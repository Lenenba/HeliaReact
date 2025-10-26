<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;
use App\Models\Content;

/** @extends Factory<Content> */
class ContentFactory extends Factory
{
    protected $model = Content::class;

    public function definition(): array
    {
        $title = $this->faker->unique()->sentence(4);
        return [
            'type'         => 'post',
            'title'        => $title,
            'slug'         => Str::slug($title),
            'status'       => $this->faker->randomElement(['draft', 'published']),
            'published_at' => now()->subDays(rand(0, 30)),
            'locale'       => $this->faker->randomElement([null, 'fr', 'en']),
            'excerpt'      => $this->faker->sentence(15),
            'body'         => $this->faker->paragraphs(5, true),
            'meta'         => ['seo_title' => $title, 'seo_desc' => $this->faker->sentence()],
            'author_id'    => null,
        ];
    }

    public function page(): self
    {
        return $this->state(fn() => [
            'type' => 'page',
            'status' => 'published',
        ]);
    }

    public function draft(): self
    {
        return $this->state(fn() => ['status' => 'draft', 'published_at' => null]);
    }

    public function published(): self
    {
        return $this->state(fn() => ['status' => 'published', 'published_at' => now()->subDays(rand(1, 10))]);
    }
}
