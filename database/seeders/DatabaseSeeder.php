<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // (Optionnel) créer un admin de démo si besoin
        if (class_exists(User::class) && !User::where('email', 'admin@example.com')->exists()) {
            $u = User::factory()->create([
                'name' => 'Admin',
                'email' => 'admin@example.com',
                'password' => 'password', // change en local
            ]);
            // adapte selon ta logique de rôle/permission
            // if (method_exists($u, 'assignRole')) {
            //     $u->assignRole('admin');
            // } else {
            //     $u->role = 'admin';
            //     $u->save();
            // }
        }

        // Ordre logique
        $this->call(MediaSeeder::class);     // crée des fichiers + conversions
        $this->call(TagSeeder::class);
        $this->call(ContentSeeder::class);   // crée pages/posts + attache médias + tags
        $this->call(MenuSeeder::class);
    }
}
