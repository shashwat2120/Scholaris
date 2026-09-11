<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="Scholaris is an online learning platform where students enroll in instructor-led courses, watch video lessons, take quizzes, and track their progress from lesson to certificate.">

        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Scholaris">
        <meta property="og:title" content="Scholaris - Learn new skills, at your own pace">
        <meta property="og:description" content="Enroll in courses built by real instructors, watch video lessons, and track your progress every step of the way.">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <script>
            (function () {
                var stored = localStorage.getItem('theme');
                var isDark = stored
                    ? stored === 'dark'
                    : window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.classList.toggle('dark', isDark);
            })();
        </script>

        <!-- Fonts -->
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link href="https://fonts.bunny.net/css?family=figtree:400,500,600&display=swap" rel="stylesheet" />

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/js/app.jsx', "resources/js/Pages/{$page['component']}.jsx"])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        @inertia
    </body>
</html>
