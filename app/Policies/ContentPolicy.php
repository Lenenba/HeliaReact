<?php

namespace App\Policies;

use App\Models\User;
use App\Models\Content;

class ContentPolicy
{
    public function viewAny(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function view(User $user, Content $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function create(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function update(User $user, Content $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function delete(User $user, Content $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
}
