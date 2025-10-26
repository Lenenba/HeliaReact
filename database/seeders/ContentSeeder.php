<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Arr;
use Illuminate\Support\Str;
use App\Models\Content;
use App\Models\Media;
use App\Models\Tag;

class ContentSeeder extends Seeder
{
    public function run(): void
    {
        // Pages basiques
        $pages = [
            ['title' => 'About Us',   'slug' => 'about-us'],
            ['title' => 'Contact',    'slug' => 'contact'],
            ['title' => 'Services',   'slug' => 'services'],
        ];

        foreach ($pages as $p) {
            Content::factory()->page()->create([
                'title' => $p['title'],
                'slug'  => $p['slug'],
                'excerpt' => 'Static page: ' . $p['title'],
                'body' => "## {$p['title']}\n\nThis is a seeded page.",
            ]);
        }

        // Posts
        $posts = Content::factory()->count(10)->published()->create();

        // Tags optionnels
        if (class_exists(Tag::class)) {
            $tags = collect(['tech', 'news', 'tips', 'guides', 'design'])->map(function ($t) {
                return Tag::firstOrCreate(['slug' => Str::slug($t)], ['name' => $t]);
            });
        }

        // Associer médias
        $allMedia = Media::inRandomOrder()->get();
        foreach ($posts as $idx => $post) {
            // cover
            if ($cover = $allMedia->get($idx % max(1, $allMedia->count()))) {
                $post->media()->syncWithPivotValues([$cover->id], ['role' => 'cover', 'order' => 0], false);
            }
            // gallery (2-3 images aléatoires)
            $gallery = $allMedia->shuffle()->take(rand(2, 3));
            $map = [];
            foreach ($gallery as $i => $m) {
                $map[$m->id] = ['role' => 'gallery', 'order' => $i];
            }
            if (!empty($map)) $post->media()->syncWithoutDetaching($map);

            // tags
            if (isset($tags)) {
                $post->tags()->sync($tags->random(rand(1, 3))->pluck('id')->all());
            }
        }
    }
}
