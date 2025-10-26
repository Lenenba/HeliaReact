<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use App\Services\MediaStorageService;
use Illuminate\Support\Facades\Storage;
use App\Http\Requests\Admin\MediaStoreRequest;
use App\Http\Requests\Admin\MediaUpdateRequest;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class MediaController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Media::class);

        $q = Media::query()->latest();
        if ($request->filled('type')) $q->where('type', $request->string('type'));

        $media = $q->paginate(24)->withQueryString()
            ->through(fn($m) => [
                'id'    => $m->id,
                'uuid'  => $m->uuid,
                'title' => $m->title,
                'alt'   => $m->alt,
                'type'  => $m->type,
                'mime'  => $m->mime,
                'size'  => $m->size_bytes,
                'width' => $m->width,
                'height' => $m->height,
                'created_at' => $m->created_at,
                'url'       => $m->url(),
                'thumb_url' => $m->conversionUrl('thumb') ?? $m->url(),
            ]);

        return inertia('Admin/Media/Index', [
            'media'   => $media,
            'filters' => ['type' => $request->string('type')->toString() ?? null],
        ]);
    }

    public function store(MediaStoreRequest $request, MediaStorageService $store)
    {
        $this->authorize('create', Media::class);

        $m = $store->storeUpload($request->file('file'), $request->user()->id);
        if ($request->filled('title'))      $m->title = $request->string('title');
        if ($request->filled('alt'))        $m->alt = $request->string('alt');
        if ($request->filled('caption'))    $m->caption = $request->string('caption');
        if ($request->filled('is_public'))  $m->is_public = (bool)$request->boolean('is_public');
        $m->save();

        return back()->with('success', 'Media uploaded.');
    }

    public function show(Media $medium)
    {
        $this->authorize('view', $medium);
        $medium->load('conversions');

        return inertia('Admin/Media/Show', [
            'media' => [
                'id'    => $medium->id,
                'uuid'  => $medium->uuid,
                'title' => $medium->title,
                'alt'   => $medium->alt,
                'caption' => $medium->caption,
                'type'  => $medium->type,
                'mime'  => $medium->mime,
                'size'  => $medium->size_bytes,
                'width' => $medium->width,
                'height' => $medium->height,
                'is_public' => $medium->is_public,
                'published_at' => $medium->published_at,
                'url'   => $medium->url(),
                'thumb_url' => $medium->conversionUrl('thumb') ?? $medium->url(),
                'preview_url' => $medium->conversionUrl('preview') ?? $medium->url(),
                'webp_url'   => $medium->conversionUrl('webp'),
                'conversions' => $medium->conversions->map(fn($c) => [
                    'name' => $c->name,
                    'path' => $c->path,
                    'mime' => $c->mime,
                    'width' => $c->width,
                    'height' => $c->height
                ]),
            ],
        ]);
    }

    public function update(MediaUpdateRequest $request, Media $medium)
    {
        $this->authorize('update', $medium);
        $medium->update($request->validated());
        return back()->with('success', 'Media updated.');
    }

    public function destroy(Media $medium)
    {
        $this->authorize('delete', $medium);

        // delete files
        $disk = $medium->disk;
        Storage::disk($disk)->delete([$medium->dir . '/' . $medium->filename]);
        foreach ($medium->conversions as $c) {
            Storage::disk($c->disk)->delete($c->path);
        }
        $medium->delete();

        return back()->with('success', 'Media deleted.');
    }
}
