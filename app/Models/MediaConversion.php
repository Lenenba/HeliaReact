<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaConversion extends Model
{
    protected $fillable = [
        'media_id',
        'name',
        'disk',
        'path',
        'mime',
        'extension',
        'size_bytes',
        'width',
        'height',
        'ready_at',
        'failed_at'
    ];

    protected $casts = [
        'ready_at' => 'datetime',
        'failed_at' => 'datetime',
    ];

    public function media()
    {
        return $this->belongsTo(Media::class);
    }
}
