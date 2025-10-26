<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Menu;
use App\Models\MenuItem;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $menu = Menu::firstOrCreate(['slug' => 'main'], [
            'name' => 'Main navigation',
            'description' => 'Primary site menu',
            'settings' => ['theme' => 'default'],
        ]);

        // Home (route 'home' si tu l'as bien définie)
        $home = MenuItem::create([
            'menu_id' => $menu->id,
            'title'   => 'Home',
            'route_name' => 'home',
            'order'   => 0,
        ]);

        // Blog (liste)
        $blog = MenuItem::create([
            'menu_id' => $menu->id,
            'title'   => 'Blog',
            'route_name' => 'blog.index',
            'order'   => 1,
        ]);

        // Pages
        $pages = MenuItem::create([
            'menu_id' => $menu->id,
            'title'   => 'Pages',
            'order'   => 2,
        ]);

        MenuItem::create([
            'menu_id' => $menu->id,
            'parent_id' => $pages->id,
            'title'   => 'About Us',
            'route_name' => 'pages.show',
            'route_params' => ['slug' => 'about-us'],
            'order'   => 0,
        ]);

        MenuItem::create([
            'menu_id' => $menu->id,
            'parent_id' => $pages->id,
            'title'   => 'Contact',
            'route_name' => 'pages.show',
            'route_params' => ['slug' => 'contact'],
            'order'   => 1,
        ]);
    }
}
