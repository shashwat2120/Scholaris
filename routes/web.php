<?php

use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\InstructorController;
use App\Http\Controllers\Admin\StudentController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\CertificateController;
use App\Http\Controllers\CourseAnalyticsController;
use App\Http\Controllers\CourseController;
use App\Http\Controllers\EnrollmentController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\Instructor\DashboardController as InstructorDashboardController;
use App\Http\Controllers\LearningController;
use App\Http\Controllers\LessonCommentController;
use App\Http\Controllers\LessonController;
use App\Http\Controllers\ModuleController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\ProgressController;
use App\Http\Controllers\QuestionController;
use App\Http\Controllers\QuestionOptionController;
use App\Http\Controllers\QuizAttemptController;
use App\Http\Controllers\QuizController;
use App\Http\Controllers\Student\DashboardController as StudentDashboardController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'featuredCourses' => \App\Models\Course::query()
            ->where('status', 'published')
            ->with(['category:id,name', 'instructor:id,name'])
            ->withCount('modules')
            ->latest()
            ->take(6)
            ->get(),
        'categories' => \App\Models\Category::orderBy('name')->pluck('name'),
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();

    return match (true) {
        $user->hasRole('admin') => redirect()->route('admin.dashboard'),
        $user->hasRole('instructor') => redirect()->route('instructor.dashboard'),
        default => redirect()->route('student.dashboard'),
    };
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

Route::middleware(['auth', 'verified', 'role:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/dashboard', [AdminDashboardController::class, 'index'])->name('dashboard');

    Route::get('/instructors', [InstructorController::class, 'index'])->name('instructors.index');
    Route::patch('/instructors/{instructor}/approve', [InstructorController::class, 'approve'])->name('instructors.approve');
    Route::patch('/instructors/{instructor}/suspend', [InstructorController::class, 'suspend'])->name('instructors.suspend');
    Route::patch('/instructors/{instructor}/reactivate', [InstructorController::class, 'reactivate'])->name('instructors.reactivate');
    Route::delete('/instructors/{instructor}', [InstructorController::class, 'destroy'])->name('instructors.destroy');

    Route::get('/students', [StudentController::class, 'index'])->name('students.index');
    Route::patch('/students/{student}/suspend', [StudentController::class, 'suspend'])->name('students.suspend');
    Route::patch('/students/{student}/reactivate', [StudentController::class, 'reactivate'])->name('students.reactivate');
    Route::delete('/students/{student}', [StudentController::class, 'destroy'])->name('students.destroy');

    Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
    Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
    Route::patch('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
    Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');
});

Route::middleware(['auth', 'verified', 'role:admin|instructor'])->prefix('instructor')->name('instructor.')->group(function () {
    Route::get('/dashboard', [InstructorDashboardController::class, 'index'])->name('dashboard');
});

Route::middleware(['auth', 'verified', 'role:admin|instructor'])->group(function () {
    Route::resource('courses', CourseController::class)->except(['show']);
    Route::patch('courses/{course}/publish', [CourseController::class, 'togglePublish'])->name('courses.publish');
    Route::get('courses/{course}/analytics', [CourseAnalyticsController::class, 'show'])->name('courses.analytics');

    Route::post('courses/{course}/modules', [ModuleController::class, 'store'])->name('modules.store');
    Route::put('modules/{module}', [ModuleController::class, 'update'])->name('modules.update');
    Route::delete('modules/{module}', [ModuleController::class, 'destroy'])->name('modules.destroy');

    Route::post('modules/{module}/lessons', [LessonController::class, 'store'])->name('lessons.store');
    Route::put('lessons/{lesson}', [LessonController::class, 'update'])->name('lessons.update');
    Route::delete('lessons/{lesson}', [LessonController::class, 'destroy'])->name('lessons.destroy');

    Route::post('modules/{module}/quiz', [QuizController::class, 'store'])->name('quizzes.store');
    Route::put('quizzes/{quiz}', [QuizController::class, 'update'])->name('quizzes.update');
    Route::delete('quizzes/{quiz}', [QuizController::class, 'destroy'])->name('quizzes.destroy');

    Route::post('quizzes/{quiz}/questions', [QuestionController::class, 'store'])->name('questions.store');
    Route::put('questions/{question}', [QuestionController::class, 'update'])->name('questions.update');
    Route::delete('questions/{question}', [QuestionController::class, 'destroy'])->name('questions.destroy');

    Route::post('questions/{question}/options', [QuestionOptionController::class, 'store'])->name('question-options.store');
    Route::put('question-options/{questionOption}', [QuestionOptionController::class, 'update'])->name('question-options.update');
    Route::delete('question-options/{questionOption}', [QuestionOptionController::class, 'destroy'])->name('question-options.destroy');
});

Route::middleware(['auth', 'verified', 'role:student'])->prefix('student')->name('student.')->group(function () {
    Route::get('/dashboard', [StudentDashboardController::class, 'index'])->name('dashboard');
});

Route::get('/about', [PageController::class, 'about'])->name('about');
Route::get('/contact', [PageController::class, 'contact'])->name('contact');
Route::get('/terms', [PageController::class, 'terms'])->name('terms');
Route::get('/privacy', [PageController::class, 'privacy'])->name('privacy');

Route::get('/catalog', [CatalogController::class, 'index'])->name('catalog.index');
Route::get('/catalog/{course:slug}', [CatalogController::class, 'show'])->name('catalog.show');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::post('/courses/{course}/enroll', [EnrollmentController::class, 'store'])->name('enrollments.store');

    Route::get('/learn/{course:slug}/{lesson}', [LearningController::class, 'show'])->name('learn.show');
    Route::post('/lessons/{lesson}/progress', [ProgressController::class, 'update'])->name('progress.update');

    Route::post('/lessons/{lesson}/comments', [LessonCommentController::class, 'store'])->name('lesson-comments.store');
    Route::delete('/lesson-comments/{comment}', [LessonCommentController::class, 'destroy'])->name('lesson-comments.destroy');

    Route::get('/learn/{course:slug}/quiz/{quiz}', [QuizAttemptController::class, 'show'])->name('learn.quiz');
    Route::post('/quizzes/{quiz}/attempts', [QuizAttemptController::class, 'store'])->name('quiz-attempts.store');

    Route::get('/certificates/{course:slug}', [CertificateController::class, 'show'])->name('certificates.show');
    Route::get('/certificates/{course:slug}/download', [CertificateController::class, 'download'])->name('certificates.download');

    Route::post('/courses/{course:slug}/reviews', [ReviewController::class, 'store'])->name('reviews.store');
    Route::delete('/reviews/{review}', [ReviewController::class, 'destroy'])->name('reviews.destroy');

    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'markAsRead'])->name('notifications.read');
    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])->name('notifications.read-all');
});

require __DIR__.'/auth.php';
