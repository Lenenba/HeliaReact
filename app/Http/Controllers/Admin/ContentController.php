<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\ContentStoreRequest;
use App\Http\Requests\Admin\ContentUpdateRequest;
use App\Models\Content;
use App\Models\Tag;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;

class ContentController extends Controller
{
    use AuthorizesRequests;

    public function index(Request $request)
    {
        $this->authorize('viewAny', Content::class);

        $q = Content::query()
            ->when($request->filled('type'), fn($qq) => $qq->where('type', $request->string('type')))
            ->when($request->filled('status'), fn($qq) => $qq->where('status', $request->string('status')))
            ->when($request->filled('q'), function ($qq) use ($request) {
                $s = $request->string('q');
                $qq->where(function ($w) use ($s) {
                    $w->where('title', 'like', "%{$s}%")
                        ->orWhere('slug', 'like', "%{$s}%")
                        ->orWhere('excerpt', 'like', "%{$s}%");
                });
            })
            ->latest();

        $contents = $q->paginate(20)->withQueryString();

        return inertia('Admin/Contents/Index', [
            'contents' => $contents,
            'filters'  => [
                'type'   => $request->string('type')->toString() ?: null,
                'status' => $request->string('status')->toString() ?: null,
                'q'      => $request->string('q')->toString() ?: null,
            ],
        ]);
    }

    public function create()
    {
        $this->authorize('create', Content::class);

        return inertia('Admin/Contents/Create', [
            'defaults' => [
                'type'   => 'post',
                'status' => 'draft',
            ],
        ]);
    }

    public function store(ContentStoreRequest $request)
    {
        $this->authorize('create', Content::class);

        $data = $request->validated();

        // Création du contenu (on ne garde que les colonnes du modèle)
        $content = Content::create(
            Arr::only($data, [
                'type',
                'title',
                'slug',
                'status',
                'published_at',
                'excerpt',
                'body',
                'locale',
                'meta',
            ])
        );

        // --- TAGS (CSV) ---
        $this->syncTagsFromCsv($content, Arr::get($data, 'tags'));

        // --- MEDIAS (polymorphique via `mediables`) ---
        $this->syncMediaUsingRoles($content, (int) ($data['cover_media_id'] ?? 0), $data['gallery_media_ids'] ?? []);

        return redirect()
            ->route('admin.contents.edit', $content)
            ->with('success', 'Content created.');
    }

    public function edit(Content $content)
    {
        $this->authorize('update', $content);

        // Préparer props minimales (cover id & gallery ids)
        $coverId    = optional($content->cover()->first())->id;
        $galleryIds = $content->gallery()->pluck('media.id')->values();

        // Tags → CSV "name1, name2, ..."
        $tagsCsv = method_exists($content, 'tags')
            ? $content->tags()->orderBy('name')->pluck('name')->implode(', ')
            : '';

        return inertia('Admin/Contents/Edit', [
            'content' => $content,
            'media'   => [
                'cover_media_id'     => $coverId,
                'gallery_media_ids'  => $galleryIds,
            ],
            'tags' => $tagsCsv,
        ]);
    }

    public function update(ContentUpdateRequest $request, Content $content)
    {
        $this->authorize('update', $content);

        $data = $request->validated();

        // Mise à jour du contenu (colonnes du modèle uniquement)
        $content->update(
            Arr::only($data, [
                'type',
                'title',
                'slug',
                'status',
                'published_at',
                'excerpt',
                'body',
                'locale',
                'meta',
            ])
        );

        // --- TAGS (CSV) ---
        $this->syncTagsFromCsv($content, Arr::get($data, 'tags'));

        // --- MEDIAS (polymorphique via `mediables`) ---
        $this->syncMediaUsingRoles($content, (int) ($data['cover_media_id'] ?? 0), $data['gallery_media_ids'] ?? []);

        return back()->with('success', 'Content updated.');
    }

    public function destroy(Content $content)
    {
        $this->authorize('delete', $content);

        $content->delete();

        return redirect()
            ->route('admin.contents.index')
            ->with('success', 'Content deleted.');
    }

    // ============================================================
    // =============== Helpers privés (tags & médias) =============
    // ============================================================

    /**
     * Parse un CSV de tags (ex: "news, Laravel, react") et sync sur $content->tags().
     * - Crée les tags manquants (slugifiés).
     * - Sync par IDs (remplace l'existant).
     */
    private function syncTagsFromCsv(Content $content, ?string $csv): void
    {
        $names = collect(explode(',', (string) $csv))
            ->map(fn($s) => trim($s))
            ->filter()
            ->unique()
            ->values();

        if ($names->isEmpty()) {
            $content->tags()->sync([]);
            return;
        }

        $ids = $names->map(function (string $name) {
            $slug = Str::slug($name);
            $tag  = Tag::firstOrCreate(['slug' => $slug], ['name' => $name]);
            return $tag->id;
        })->all();

        $content->tags()->sync($ids);
    }

    /**
     * Associe la cover (0..1) et la galerie (0..n) via la relation polymorphique `media()` :
     * - role = 'cover' pour la couverture
     * - role = 'gallery' pour la galerie
     * NOTE : `sync()` déduplique par clé liée (media_id). On exclut la cover de la gallery.
     */
    private function syncMediaUsingRoles(Content $content, int $coverId = 0, array $galleryIds = []): void
    {
        $map = []; // [media_id => ['role' => ..., 'order' => ...]]

        if ($coverId > 0) {
            $map[$coverId] = ['role' => 'cover', 'order' => 0];
        }

        $gallery = collect($galleryIds)
            ->filter(fn($v) => (int) $v > 0)
            ->map(fn($v) => (int) $v)
            ->unique()
            ->values();

        if ($coverId > 0) {
            $gallery = $gallery->reject(fn($id) => $id === $coverId)->values();
        }

        foreach ($gallery as $i => $id) {
            $map[$id] = ['role' => 'gallery', 'order' => $i];
        }

        // pivot polymorphique: on utilise la relation morphToMany définie sur Content::media()
        $content->media()->sync($map);
    }
}
