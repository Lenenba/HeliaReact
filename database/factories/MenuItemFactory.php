<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\MenuItem>
 */
class MenuItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'menu_id'     => null,           // à fournir dans le seeder
            'parent_id'   => null,
            'title'       => ucfirst($this->faker->words(2, true)),
            'url'         => null,
            'route_name'  => null,
            'route_params' => null,
            'is_active'   => true,
            'order'       => 0,
            'path'        => null,           // observer va compléter
            'depth'       => 0,
            'target'      => 'self',
            'rel'         => null,
            'icon'        => null,
            'visibility'  => null,
        ];
    }
}
