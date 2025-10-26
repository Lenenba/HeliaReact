<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\MenuItemStoreRequest;
use App\Models\Menu;
use App\Models\MenuItem;
use Illuminate\Http\Request;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class MenuItemController extends Controller
{
    use AuthorizesRequests;
    public function store(Request $request, Menu $menu)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'integer', 'exists:menu_items,id'],
            'order' => ['nullable', 'integer'],
            'link_mode' => ['nullable', 'in:custom_url,route,content'], // NEW
            // pour mode content :
            'content_type' => ['nullable', 'in:page,post'],
            'content_id' => ['nullable', 'integer', 'exists:contents,id'],
            // existants :
            'url' => ['nullable', 'string', 'max:2048'],
            'route_name' => ['nullable', 'string', 'max:255'],
            'route_params' => ['nullable', 'array'],
        ]);

        if (($data['link_mode'] ?? null) === 'content') {
            $content = \App\Models\Content::query()
                ->where('id', $data['content_id'] ?? 0)
                ->when($data['content_type'] ?? null, fn($q, $t) => $q->where('type', $t))
                ->firstOrFail();

            $data['route_name'] = $this->routeForContentType($content->type);
            $data['route_params'] = ['slug' => $content->slug];
            $data['url'] = null; // pas d’URL brute
        }

        // Nettoyage : on ne stocke pas link_mode/content_* (transients)
        unset($data['link_mode'], $data['content_type'], $data['content_id']);

        $data['menu_id'] = $menu->id;
        $item = \App\Models\MenuItem::create($data);

        return back()->with('success', 'Menu item created.');
    }


    public function update(Request $request, Menu $menu, MenuItem $item)
    {
        $data = $request->validate([
            'title' => ['required', 'string', 'max:255'],
            'parent_id' => ['nullable', 'integer', 'exists:menu_items,id'],
            'order' => ['nullable', 'integer'],
            'link_mode' => ['nullable', 'in:custom_url,route,content'],
            'content_type' => ['nullable', 'in:page,post'],
            'content_id' => ['nullable', 'integer', 'exists:contents,id'],
            'url' => ['nullable', 'string', 'max:2048'],
            'route_name' => ['nullable', 'string', 'max:255'],
            'route_params' => ['nullable', 'array'],
        ]);

        if (($data['link_mode'] ?? null) === 'content') {
            $content = \App\Models\Content::query()
                ->where('id', $data['content_id'] ?? 0)
                ->when($data['content_type'] ?? null, fn($q, $t) => $q->where('type', $t))
                ->firstOrFail();

            $data['route_name'] = $this->routeForContentType($content->type);
            $data['route_params'] = ['slug' => $content->slug];
            $data['url'] = null;
        }

        unset($data['link_mode'], $data['content_type'], $data['content_id']);

        $item->update($data);

        return back()->with('success', 'Menu item updated.');
    }


    public function destroy(Menu $menu, MenuItem $item)
    {
        $this->authorize('delete', $item);
        $item->delete();
        return back()->with('success', 'Item deleted.');
    }

    // Reorder siblings in one shot
    public function sort(Request $request, Menu $menu)
    {
        $this->authorize('update', $menu);
        $validated = $request->validate([
            'parent_id' => ['nullable', 'integer', 'exists:menu_items,id'],
            'ids'       => ['required', 'array'],
            'ids.*'     => ['integer', 'exists:menu_items,id'],
        ]);

        $siblings = MenuItem::where('menu_id', $menu->id)
            ->where('parent_id', $validated['parent_id'] ?? null)
            ->whereIn('id', $validated['ids'])
            ->get()
            ->keyBy('id');

        foreach ($validated['ids'] as $pos => $id) {
            if (isset($siblings[$id])) {
                $siblings[$id]->order = $pos;
                $siblings[$id]->saveQuietly();
            }
        }

        return back()->with('success', 'Order updated.');
    }

    // Move item under a different parent
    public function move(Request $request, Menu $menu, MenuItem $item)
    {
        $this->authorize('update', $menu);
        $data = $request->validate([
            'new_parent_id' => ['nullable', 'integer', 'exists:menu_items,id'],
            'new_position'  => ['nullable', 'integer', 'min:0'],
        ]);

        $item->parent_id = $data['new_parent_id'] ?? null;
        $item->order = $data['new_position'] ?? 0;
        $item->save(); // observer handles depth/path and siblings will be re-indexed by UI if needed

        return back()->with('success', 'Item moved.');
    }

    private function routeForContentType(string $type): string
    {
        return match ($type) {
            'page' => 'pages.show',
            'post' => 'blog.show',
            default => throw new \InvalidArgumentException('Unsupported content type'),
        };
    }
}
