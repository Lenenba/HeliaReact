<?php

namespace App\Http\Controllers\Admin;

use App\Models\Content;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class ContentLookupController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny', Content::class);

        $type = $request->string('type')->toString();
        abort_unless(in_array($type, ['page', 'post']), 422, 'Invalid type');

        $q = Content::query()
            ->where('type', $type)
            ->select(['id', 'title', 'slug', 'type', 'status', 'published_at'])
            ->when($request->filled('q'), function ($qq) use ($request) {
                $s = $request->string('q');
                $qq->where(function ($w) use ($s) {
                    $w->where('title', 'like', "%{$s}%")
                        ->orWhere('slug', 'like', "%{$s}%");
                });
            })
            ->orderBy('title');

        // pour éviter d’ajouter de la logique “published only” à ce stade admin
        $items = $q->limit(20)->get();

        return response()->json(['data' => $items]);
    }
}
