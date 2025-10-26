<?php

namespace App\Http\Controllers\Admin;

use App\Models\Media;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class MediaLookupController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Media::class);

        $q = $request->string('q')->toString();
        $type = $request->string('type')->toString(); // 'image' optionnel

        $items = Media::query()
            ->when($type === 'image', fn($qq) => $qq->where('type', 'image'))
            ->when($q !== '', fn($qq) => $qq->where(function ($w) use ($q) {
                $w->where('title', 'like', "%{$q}%")
                    ->orWhere('alt', 'like', "%{$q}%")
                    ->orWhere('caption', 'like', "%{$q}%");
            }))
            ->latest('id')
            ->limit(24)
            ->get(['id', 'title', 'alt', 'type', 'mime', 'size', 'width', 'height', 'thumb_url', 'preview_url', 'url']);

        return response()->json(['data' => $items]);
    }
}
