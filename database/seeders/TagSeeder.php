<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use App\Models\Tag;

class TagSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['tech', 'news', 'tips', 'guides', 'design'] as $t) {
            Tag::firstOrCreate(['slug' => Str::slug($t)], ['name' => $t]);
        }
    }
}
