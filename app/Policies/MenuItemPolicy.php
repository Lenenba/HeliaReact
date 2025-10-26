<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Menu;
use App\Models\MenuItem;

class MenuItemPolicy
{
    public function create(User $user, Menu $menu): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function update(User $user, MenuItem $item): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function delete(User $user, MenuItem $item): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
}
