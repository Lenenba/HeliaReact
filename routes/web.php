<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\Admin\{
    MenuController,
    MenuItemController,
    MediaController,
    ContentController,
    ContentLookupController,
    TagLookupController,
    MediaLookupController
};
use App\Http\Controllers\Public\FrontendController;

// --------------------
// Public
// --------------------
Route::get('/', [FrontendController::class, 'home'])->name('home');

Route::get('/blog', [FrontendController::class, 'blogIndex'])->name('blog.index');
Route::get('/blog/{slug}', [FrontendController::class, 'blogShow'])->name('blog.show');

Route::get('/pages/{slug}', [FrontendController::class, 'pageShow'])->name('pages.show');


// --------------------
// Authenticated (dashboard)
// --------------------
Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', fn() => Inertia::render('dashboard'))->name('dashboard');
});

// --------------------
// Admin
// --------------------
// Route::middleware(['auth', 'verified', 'can:access-admin'])
Route::middleware(['auth', 'verified'])
    ->prefix('admin')
    ->as('admin.')
    ->group(function () {

        // Menus + items
        Route::resource('menus', MenuController::class);
        Route::prefix('menus/{menu}')
            ->as('menus.')
            ->group(function () {
                Route::post('items', [MenuItemController::class, 'store'])->name('items.store');
                Route::put('items/{item}', [MenuItemController::class, 'update'])->name('items.update');
                Route::delete('items/{item}', [MenuItemController::class, 'destroy'])->name('items.destroy');
                Route::post('items/sort', [MenuItemController::class, 'sort'])->name('items.sort');
                Route::post('items/{item}/move', [MenuItemController::class, 'move'])->name('items.move');
            });
        // Content lookup
        Route::get('contents/lookup', [ContentLookupController::class, 'index'])
            ->name('contents.lookup');
        // Media
        Route::get('media', [MediaController::class, 'index'])->name('media.index');
        Route::post('media', [MediaController::class, 'store'])->name('media.store');
        Route::get('media/{medium}', [MediaController::class, 'show'])->name('media.show');
        Route::put('media/{medium}', [MediaController::class, 'update'])->name('media.update');
        Route::delete('media/{medium}', [MediaController::class, 'destroy'])->name('media.destroy');

        // Contents
        Route::resource('contents', ContentController::class)->except(['show']);
        Route::get('tags/lookup', [TagLookupController::class, 'index'])->name('tags.lookup');
        Route::post('tags', [TagLookupController::class, 'store'])->name('tags.store');

        Route::get('media/lookup', [MediaLookupController::class, 'index'])->name('media.lookup'); // liste paginée simple
    });

// --------------------
require __DIR__ . '/settings.php';
