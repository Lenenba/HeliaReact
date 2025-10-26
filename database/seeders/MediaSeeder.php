<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;
use App\Services\MediaStorageService;
use App\Models\Media;

class MediaSeeder extends Seeder
{
    public function run(): void
    {
        $count = 12; // nombre d'images
        $disk = 'media';

        $manager = new ImageManager(new Driver());
        $dir = storage_path('app/seed-tmp');
        if (!is_dir($dir)) mkdir($dir, 0777, true);

        /** @var MediaStorageService $svc */
        $svc = app(MediaStorageService::class);

        for ($i = 0; $i < $count; $i++) {
            $w = rand(800, 1600);
            $h = rand(600, 1200);

            // Image unie avec texte
            $img = $manager->create($w, $h)->fill('#' . dechex(rand(0x444444, 0xBBBBBB)));
            // (Optionnel) ajouter texte simple
            // $img->text("Seed {$i}", 20, 20);

            $tmpPath = $dir . '/seed_' . $i . '.jpg';
            $img->save($tmpPath, 85);

            $uploaded = new UploadedFile(
                $tmpPath,
                "seed_$i.jpg",
                'image/jpeg',
                null,
                true // test mode
            );

            // store + conversions
            $m = $svc->storeUpload($uploaded, null);
            // titre/alt rapides
            $m->title = "Seed Image {$i}";
            $m->alt   = "Seed {$i}";
            $m->save();
        }
    }
}
