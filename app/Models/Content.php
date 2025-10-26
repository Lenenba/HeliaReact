<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\MorphToMany;

class Content extends Model
{
    /** @use HasFactory<\Database\Factories\ContentFactory> */
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'type',
        'title',
        'slug',
        'status',
        'published_at',
        'excerpt',
        'body',
        'locale',
        'meta',
        'author_id'
    ];

    protected $casts = [
        'meta' => 'array',
        'published_at' => 'datetime',
    ];

    // Scopes
    public function scopePublished($q)
    {
        return $q->where(function ($q) {
            $q->where('status', 'published')
                ->orWhere(function ($q) {
                    $q->where('status', 'scheduled')->where('published_at', '<=', now());
                });
        });
    }

    public function media(): MorphToMany
    {
        // pivot polymorphique: table 'mediables' avec colonnes 'mediable_type', 'mediable_id'
        return $this->morphToMany(Media::class, 'mediable', 'mediables')
            ->withPivot(['role', 'order'])
            ->withTimestamps();
    }

    public function cover(): MorphToMany
    {
        return $this->morphToMany(Media::class, 'mediable', 'mediables')
            ->withPivot(['role', 'order'])
            ->wherePivot('role', 'cover')
            ->orderBy('mediables.order');
    }

    public function gallery(): MorphToMany
    {
        return $this->morphToMany(Media::class, 'mediable', 'mediables')
            ->withPivot(['role', 'order'])
            ->wherePivot('role', 'gallery')
            ->orderBy('mediables.order');
    }

    // (Optionnel) Tags
    public function tags()
    {
        return $this->belongsToMany(Tag::class, 'content_tag');
    }
}
