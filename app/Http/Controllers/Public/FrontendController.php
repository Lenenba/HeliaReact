<?php

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Content;
use Inertia\Inertia;
use Laravel\Fortify\Features;

class FrontendController extends Controller
{
    public function home()
    {
        // Page d’accueil actuelle (composant 'welcome')
        return Inertia::render('Home/Index', [
            'canRegister' => Features::enabled(Features::registration()),
        ]);
    }

    public function blogIndex()
    {
        $posts = Content::where('type', 'post')
            ->published()
            ->latest('published_at')
            ->paginate(10);

        return inertia('Blog/Index', ['posts' => $posts]);
    }

    public function blogShow(string $slug)
    {
        $post = Content::where('type', 'post')
            ->where('slug', $slug)
            ->published()
            ->firstOrFail();

        return inertia('Blog/Show', ['post' => $post]);
    }

    public function pageShow(string $slug)
    {
        $page = Content::where('type', 'page')
            ->where('slug', $slug)
            ->published()
            ->firstOrFail();

        return inertia('Pages/Show', ['page' => $page]);
    }
}
