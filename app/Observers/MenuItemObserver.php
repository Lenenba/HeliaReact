<?php

namespace App\Observers;

use App\Models\MenuItem;

class MenuItemObserver
{
    // Set depth/order defaults before create
    public function creating(MenuItem $item): void
    {
        // Ensure order is last among siblings if not provided
        if (is_null($item->order)) {
            $max = MenuItem::where('menu_id', $item->menu_id)
                ->where('parent_id', $item->parent_id)
                ->max('order');
            $item->order = is_null($max) ? 0 : $max + 1;
        }

        // Depth from parent
        $item->depth = $item->parent_id
            ? (MenuItem::find($item->parent_id)?->depth ?? 0) + 1
            : 0;
    }

    // After created, we can compute path with final ID
    public function created(MenuItem $item): void
    {
        $item->path = $item->parent_id
            ? (MenuItem::find($item->parent_id)?->path ?? '/') . $item->id . '/'
            : '/' . $item->id . '/';

        $item->saveQuietly();
    }

    public function updating(MenuItem $item): void
    {
        // If parent changed, recompute depth and rebase path for subtree
        if ($item->isDirty('parent_id')) {
            $item->depth = $item->parent_id
                ? (MenuItem::find($item->parent_id)?->depth ?? 0) + 1
                : 0;
        }
    }

    public function updated(MenuItem $item): void
    {
        if ($item->wasChanged('parent_id')) {
            // Recompute path for node and descendants
            $oldPath = $item->getOriginal('path');
            $newPath = ($item->parent_id
                ? (MenuItem::find($item->parent_id)?->path ?? '/')
                : '/'
            ) . $item->id . '/';

            $item->path = $newPath;
            $item->saveQuietly();

            // Rebase descendants
            MenuItem::where('menu_id', $item->menu_id)
                ->where('path', 'LIKE', $oldPath . '%')
                ->where('id', '!=', $item->id)
                ->get()
                ->each(function (MenuItem $child) use ($oldPath, $newPath) {
                    $child->path = preg_replace('#^' . preg_quote($oldPath, '#') . '#', $newPath, $child->path);
                    // recompute depth from path
                    $child->depth = max(0, substr_count(trim($child->path, '/'), '/') - 1);
                    $child->saveQuietly();
                });
        }
    }
}
