<?php

namespace App\Models;

use App\Models\Content;
use Illuminate\Support\Str;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\MorphedByMany;

class Media extends Model
{
    /** @use HasFactory<\Database\Factories\MediaFactory> */
    use HasFactory, SoftDeletes;
    protected $fillable = [
        'uuid',
        'title',
        'alt',
        'caption',
        'type',
        'mime',
        'extension',
        'size_bytes',
        'width',
        'height',
        'dominant_color',
        'duration_ms',
        'disk',
        'dir',
        'filename',
        'original_name',
        'sha256',
        'exif',
        'meta',
        'is_public',
        'published_at',
        'created_by',
        'updated_by'
    ];

    protected $casts = [
        'exif' => 'array',
        'meta' => 'array',
        'is_public' => 'boolean',
        'published_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Media $m) {
            $m->uuid = $m->uuid ?: (string) Str::uuid();
        });
    }

    public function conversions()
    {
        return $this->hasMany(MediaConversion::class);
    }

    public function contents(): MorphedByMany
    {
        return $this->morphedByMany(Content::class, 'mediable', 'mediables')
            ->withPivot(['role', 'order'])
            ->withTimestamps();
    }

    public function url(): string
    {
        return config('filesystems.disks.' . $this->disk . '.url') . '/' . trim($this->dir . '/' . $this->filename, '/');
    }

    public function conversionUrl(string $name): ?string
    {
        $c = $this->conversions()->where('name', $name)->first();
        if (!$c) return null;
        $base = config('filesystems.disks.' . $c->disk . '.url');
        return $base . '/' . ltrim($c->path, '/');
    }
}
