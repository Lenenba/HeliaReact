<?php

namespace App\Http\Controllers\Admin;

use App\Models\Menu;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\MenuStoreRequest;
use Illuminate\Foundation\Auth\Access\AuthorizesRequests;

class MenuController extends Controller
{
    use AuthorizesRequests;
    public function index()
    {
        $this->authorize('viewAny', Menu::class);
        $menus = Menu::query()->latest()->paginate(20);
        return inertia('Admin/Menus/Index', ['menus' => $menus]);
    }

    public function create()
    {
        $this->authorize('create', Menu::class);
        return inertia('Admin/Menus/Create');
    }

    public function store(MenuStoreRequest $request)
    {
        $menu = Menu::create($request->validated());
        return redirect()->route('admin.menus.edit', $menu)->with('success', 'Menu created.');
    }

    public function edit(Menu $menu)
    {
        $this->authorize('update', $menu);
        // eager load a flattened, pre-ordered tree for UI
        $items = $menu->allItems()
            ->orderBy('path')
            ->orderBy('order')
            ->get();
        return inertia('Admin/Menus/Edit', [
            'menu' => $menu,
            'items' => $menu->items()->orderBy('path')->get(),
        ]);
    }

    public function update(MenuStoreRequest $request, Menu $menu)
    {
        $this->authorize('update', $menu);
        $menu->update($request->validated());
        return back()->with('success', 'Menu updated.');
    }

    public function destroy(Menu $menu)
    {
        $this->authorize('delete', $menu);
        $menu->delete();
        return redirect()->route('admin.menus.index')->with('success', 'Menu deleted.');
    }
}
