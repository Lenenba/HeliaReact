<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\SoftDeletes;

class MenuItem extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'menu_id',
        'parent_id',
        'title',
        'url',
        'route_name',
        'route_params',
        'is_active',
        'order',
        'path',
        'depth',
        'target',
        'rel',
        'icon',
        'visibility'
    ];

    protected $casts = [
        'route_params' => 'array',
        'visibility'   => 'array',
        'is_active'    => 'boolean',
        'order'        => 'integer',
        'depth'        => 'integer',
    ];

    // Relations
    public function menu()
    {
        return $this->belongsTo(Menu::class);
    }
    public function parent()
    {
        return $this->belongsTo(MenuItem::class, 'parent_id');
    }
    public function children()
    {
        return $this->hasMany(MenuItem::class, 'parent_id')->orderBy('order');
    }

    /**
     * Scopes
     * @return Builder
     */
    public function scopeActive($q): Builder
    {
        return $q->where('is_active', true);
    }

    /**
     * Compute the materialized path for this menu item.
     * @return string
     */
    public function computePath(): string
    {
        // Build path by walking up the tree
        $node = $this;
        $ids  = [];
        while ($node) {
            $ids[] = $node->id ?? 'tmp';
            $node = $node->parent; // if not loaded, consider preloading to reduce queries
        }
        $ids = array_reverse($ids);
        return '/' . implode('/', $ids) . '/';
    }
}
