<?php

namespace App\Services;

use App\Models\Menu;
use Illuminate\Support\Arr;

class MenuTreeBuilder
{
    /** Build nested tree for a given menu slug, with computed hrefs */
    public function build(string $slug): array
    {
        $menu = Menu::whereSlug($slug)->firstOrFail();

        $items = $menu->allItems()
            ->where('is_active', true)
            ->orderBy('path')->orderBy('order')
            ->get(['id', 'parent_id', 'title', 'url', 'route_name', 'route_params', 'target', 'rel', 'depth'])
            ->map(function ($i) {
                // compute href server-side
                $href = $i->url
                    ? $i->url
                    : ($i->route_name ? route($i->route_name, $i->route_params ?? []) : '#');

                return [
                    'id'        => $i->id,
                    'parent_id' => $i->parent_id,
                    'title'     => $i->title,
                    'href'      => $href,
                    'target'    => $i->target,
                    'rel'       => $i->rel,
                    'depth'     => $i->depth,
                    'children'  => [], // to be filled
                ];
            })
            ->toArray();

        $byId = [];
        foreach ($items as &$it) {
            $byId[$it['id']] = &$it;
        }
        $root = [];
        foreach ($items as &$it) {
            if ($it['parent_id']) {
                $byId[$it['parent_id']]['children'][] = &$it;
            } else {
                $root[] = &$it;
            }
        }
        return $root;
    }
}
