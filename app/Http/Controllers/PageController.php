<?php

namespace App\Http\Controllers;

use Inertia\Inertia;
use Inertia\Response;

class PageController extends Controller
{
    public function about(): Response
    {
        return Inertia::render('Pages/About');
    }

    public function contact(): Response
    {
        return Inertia::render('Pages/Contact');
    }

    public function terms(): Response
    {
        return Inertia::render('Pages/Terms');
    }

    public function privacy(): Response
    {
        return Inertia::render('Pages/Privacy');
    }
}
