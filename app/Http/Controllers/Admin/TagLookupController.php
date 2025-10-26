<?php
// app/Http/Controllers/Admin/TagLookupController.php
namespace App\Http\Controllers\Admin;

use App\Models\Tag;
use App\Models\Content;
use Illuminate\Support\Str;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class TagLookupController extends Controller
{
    use AuthorizesRequests;
    public function index(Request $request)
    {
        $this->authorize('viewAny',  Content::class); // ou une policy dédiée

        $q = $request->string('q')->toString();
        $tags = Tag::query()
            ->when($q !== '', fn($qq) => $qq->where('name', 'like', "%{$q}%")->orWhere('slug', 'like', "%{$q}%"))
            ->orderBy('name')
            ->limit(20)
            ->get(['id', 'name', 'slug']);

        return response()->json(['data' => $tags]);
    }

    public function store(Request $request)
    {
        $this->authorize('create', Content::class); // ou policy tag
        $name = trim($request->string('name')->toString());
        abort_if($name === '', 422, 'name required');

        $slug = Str::slug($name);
        $tag = Tag::firstOrCreate(['slug' => $slug], ['name' => $name]);

        return response()->json(['data' => $tag], 201);
    }
}
