<?php
// app/Policies/MediaPolicy.php
namespace App\Policies;

use App\Models\User;
use App\Models\Media;

class MediaPolicy
{
    public function viewAny(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function view(User $user, Media $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function create(User $user): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function update(User $user, Media $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
    public function delete(User $user, Media $m): bool
    {
        // return $user->hasRole('admin');
        return true;
    }
}
