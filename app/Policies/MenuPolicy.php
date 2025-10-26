<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Menu;

class MenuPolicy
{
    public function viewAny(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function view(User $user, Menu $menu): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function create(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function update(User $user, Menu $menu): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function delete(User $user, Menu $menu): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
}
