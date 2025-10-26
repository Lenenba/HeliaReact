<?php

namespace App\Services;

use App\Models\Media;
use App\Models\MediaConversion;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class MediaStorageService
{
    public function storeUpload(UploadedFile $file, int|null $userId = null): Media
    {
        $disk = 'media';
        $mime = $file->getMimeType() ?? 'application/octet-stream';
        $ext  = strtolower($file->getClientOriginalExtension() ?: $file->extension() ?: '');
        $size = $file->getSize() ?: 0;

        // Compute SHA-256 for dedup (on stream)
        $sha = hash_file('sha256', $file->getRealPath());

        // Basic type detection
        $type = str_starts_with($mime, 'image/') ? 'image'
            : (str_starts_with($mime, 'video/') ? 'video'
                : (str_starts_with($mime, 'audio/') ? 'audio'
                    : (in_array($ext, ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']) ? 'document' : 'other')));

        // Directory by Y/m (nice spread)
        $dir = date('Y/m');

        // Filename unique
        $filename = uniqid() . ($ext ? '.' . $ext : '');

        // Store original
        $stored = $file->storeAs($dir, $filename, $disk);
        $path = Storage::disk($disk)->path($stored);

        $width = $height = $duration = null;
        $dominant = null;
        $exif = null;

        // Image metadata
        if ($type === 'image') {
            try {
                [$width, $height] = getimagesize($path) ?: [null, null];
            } catch (\Throwable $e) {
            }
        }

        $media = Media::create([
            'title'         => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
            'alt'           => null,
            'caption'       => null,
            'type'          => $type,
            'mime'          => $mime,
            'extension'     => $ext,
            'size_bytes'    => $size,
            'width'         => $width,
            'height'        => $height,
            'dominant_color' => $dominant,
            'duration_ms'   => $duration,
            'disk'          => $disk,
            'dir'           => $dir,
            'filename'      => $filename,
            'original_name' => $file->getClientOriginalName(),
            'sha256'        => $sha,
            'exif'          => $exif,
            'meta'          => [],
            'is_public'     => true,
            'published_at'  => now(),
            'created_by'    => $userId,
            'updated_by'    => $userId,
        ]);

        // Conversions synchrones (simple, on passera en queue plus tard)
        if ($type === 'image') {
            $this->generateImageConversions($media);
        }

        return $media;
    }

    public function generateImageConversions(Media $media): void
    {
        $disk = $media->disk;
        $orig = Storage::disk($disk)->path($media->dir . '/' . $media->filename);

        $manager = new ImageManager(new Driver());
        $img = $manager->read($orig);

        // thumb (400px max)
        $thumb = (clone $img)->scaleDown(width: 400, height: 400);
        $thumbRel = $media->dir . '/thumb_' . $media->filename;
        Storage::disk($disk)->put($thumbRel, (string)$thumb->toJpeg(85));
        $this->upsertConv($media, 'thumb', $disk, $thumbRel, 'image/jpeg', 'jpg', $thumb->width(), $thumb->height());

        // preview (1200px max)
        $prev = (clone $img)->scaleDown(width: 1200, height: 1200);
        $prevRel = $media->dir . '/preview_' . $media->filename;
        Storage::disk($disk)->put($prevRel, (string)$prev->toJpeg(85));
        $this->upsertConv($media, 'preview', $disk, $prevRel, 'image/jpeg', 'jpg', $prev->width(), $prev->height());

        // webp
        $webpRel = $media->dir . '/webp_' . pathinfo($media->filename, PATHINFO_FILENAME) . '.webp';
        Storage::disk($disk)->put($webpRel, (string)$img->toWebp(80));
        $this->upsertConv($media, 'webp', $disk, $webpRel, 'image/webp', 'webp', $img->width(), $img->height());
    }

    protected function upsertConv(Media $media, string $name, string $disk, string $relPath, string $mime, string $ext, int $w, int $h): void
    {
        $abs = Storage::disk($disk)->path($relPath);
        MediaConversion::updateOrCreate(
            ['media_id' => $media->id, 'name' => $name],
            [
                'disk' => $disk,
                'path' => $relPath,
                'mime' => $mime,
                'extension' => $ext,
                'size_bytes' => filesize($abs) ?: null,
                'width' => $w,
                'height' => $h,
                'ready_at' => now(),
                'failed_at' => null,
            ]
        );
    }
}
