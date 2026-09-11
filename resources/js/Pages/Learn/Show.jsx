import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import CourseSidebar from './Partials/CourseSidebar';
import LessonDiscussion from './Partials/LessonDiscussion';

function getCsrfToken() {
    const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
}

function getEmbedUrl(url, resumeSeconds = 0) {
    if (!url) return null;

    const start = Math.floor(resumeSeconds) || 0;

    try {
        const parsed = new URL(url);

        if (
            parsed.hostname.includes('youtube.com') &&
            parsed.searchParams.get('v')
        ) {
            return `https://www.youtube.com/embed/${parsed.searchParams.get('v')}${start > 0 ? `?start=${start}` : ''}`;
        }

        if (parsed.hostname === 'youtu.be') {
            return `https://www.youtube.com/embed${parsed.pathname}${start > 0 ? `?start=${start}` : ''}`;
        }

        if (parsed.hostname.includes('vimeo.com')) {
            const id = parsed.pathname.split('/').filter(Boolean).pop();
            return `https://player.vimeo.com/video/${id}${start > 0 ? `#t=${start}s` : ''}`;
        }
    } catch {
        return null;
    }

    return null;
}

export default function Show({
    course,
    modules,
    lesson,
    progress,
    courseProgressPercent,
    completedCount,
    totalLessons,
    previousLessonId,
    nextLessonId,
    nextLessonLocked,
    comments,
    currentUserId,
    canModerateComments,
}) {
    const embedUrl = useMemo(
        () => getEmbedUrl(lesson.video_url, progress?.watched_seconds),
        [lesson.video_url, lesson.id],
    );
    const isDirectVideo = lesson.video_url && !embedUrl;
    const videoRef = useRef(null);
    const lastSentRef = useRef(0);
    const hasResumedRef = useRef(false);
    const [isCompleted, setIsCompleted] = useState(
        progress?.is_completed ?? false,
    );

    useEffect(() => {
        hasResumedRef.current = false;
    }, [lesson.id]);

    const handleLoadedMetadata = (e) => {
        const video = e.target;
        const resumeAt = progress?.watched_seconds ?? 0;

        if (
            !hasResumedRef.current &&
            resumeAt > 0 &&
            resumeAt < video.duration - 3
        ) {
            video.currentTime = resumeAt;
        }

        hasResumedRef.current = true;
    };

    useEffect(() => {
        setIsCompleted(progress?.is_completed ?? false);
    }, [lesson.id, progress]);

    const sendProgress = async (payload) => {
        const res = await fetch(route('progress.update', lesson.id), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-XSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify(payload),
        });

        if (res.ok) {
            const data = await res.json();
            const wasCompleted = isCompleted;
            setIsCompleted(data.is_completed);

            // The sidebar's checkmarks and course-progress bar come from
            // server-rendered props, so refresh just those in the background
            // when completion state actually changes - without this, a
            // student who marks a lesson complete sees no visible change to
            // "X / Y lessons completed" until they reload the page.
            if (data.is_completed !== wasCompleted) {
                router.reload({
                    only: ['modules', 'courseProgressPercent', 'completedCount'],
                });
            }
        }
    };

    const handleTimeUpdate = (e) => {
        const video = e.target;
        const watched = Math.floor(video.currentTime);

        if (watched - lastSentRef.current >= 10) {
            lastSentRef.current = watched;
            sendProgress({
                watched_seconds: watched,
                video_duration_seconds: Math.floor(video.duration) || null,
            });
        }
    };

    const handleEnded = (e) => {
        const video = e.target;
        sendProgress({
            watched_seconds: Math.floor(video.duration),
            video_duration_seconds: Math.floor(video.duration),
        });
    };

    const markComplete = () => {
        sendProgress({ completed: true });
        setIsCompleted(true);
    };

    return (
        <AuthenticatedLayout
            header={
                <div>
                    <Link
                        href={route('catalog.show', course.slug)}
                        className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        &larr; {course.title}
                    </Link>
                    <h1 className="mt-1 text-xl font-semibold leading-tight text-gray-800 dark:text-gray-100">
                        {lesson.title}
                    </h1>
                </div>
            }
        >
            <Head title={`${lesson.title} - ${course.title}`} />

            <div className="py-8">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-[300px_1fr] lg:px-8">
                    <CourseSidebar
                        course={course}
                        modules={modules}
                        currentLessonId={lesson.id}
                        courseProgressPercent={courseProgressPercent}
                        completedCount={completedCount}
                        totalLessons={totalLessons}
                    />

                    <div className="order-1 space-y-4 lg:order-2">
                        <div className="overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
                            {lesson.content_type === 'video' && embedUrl && (
                                <div className="aspect-video w-full">
                                    <iframe
                                        src={embedUrl}
                                        title={lesson.title}
                                        className="h-full w-full"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                    />
                                </div>
                            )}

                            {lesson.content_type === 'video' &&
                                isDirectVideo && (
                                    <video
                                        key={lesson.id}
                                        ref={videoRef}
                                        src={lesson.video_url}
                                        controls
                                        className="aspect-video w-full bg-black"
                                        onLoadedMetadata={
                                            handleLoadedMetadata
                                        }
                                        onTimeUpdate={handleTimeUpdate}
                                        onEnded={handleEnded}
                                    >
                                        {lesson.video_captions_path && (
                                            <track
                                                kind="captions"
                                                src={`/storage/${lesson.video_captions_path}`}
                                                default
                                            />
                                        )}
                                    </video>
                                )}

                            {lesson.content_type === 'video' &&
                                !lesson.video_url && (
                                    <div className="flex aspect-video w-full items-center justify-center bg-gray-100 text-sm text-gray-500 dark:bg-gray-900 dark:text-gray-400">
                                        No video has been added to this
                                        lesson yet.
                                    </div>
                                )}

                            <div className="p-6">
                                <div className="flex items-start justify-between gap-4">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                        {lesson.title}
                                    </h2>
                                    {isCompleted && (
                                        <span className="shrink-0 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900 dark:text-green-400">
                                            Completed
                                        </span>
                                    )}
                                </div>

                                {!isCompleted &&
                                    lesson.content_type === 'video' &&
                                    progress?.watched_seconds > 0 && (
                                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                            Resuming from{' '}
                                            {Math.floor(
                                                progress.watched_seconds /
                                                    60,
                                            )}
                                            m{' '}
                                            {progress.watched_seconds % 60}s
                                        </p>
                                    )}

                                {lesson.content_type === 'text' && (
                                    <p className="mt-3 whitespace-pre-line text-gray-700 dark:text-gray-300">
                                        {lesson.content_body}
                                    </p>
                                )}

                                {lesson.content_type === 'resource' &&
                                    lesson.resource_path && (
                                        <a
                                            href={`/storage/${lesson.resource_path}`}
                                            className="mt-3 block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                            download
                                        >
                                            Download lesson resource
                                        </a>
                                    )}

                                {!isCompleted &&
                                    (lesson.content_type !== 'video' ||
                                        embedUrl) && (
                                        <button
                                            onClick={markComplete}
                                            className="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                        >
                                            Mark as complete
                                        </button>
                                    )}
                            </div>
                        </div>

                        <div className="flex justify-between">
                            {previousLessonId ? (
                                <Link
                                    href={route('learn.show', [
                                        course.slug,
                                        previousLessonId,
                                    ])}
                                    className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                                >
                                    &larr; Previous lesson
                                </Link>
                            ) : (
                                <span />
                            )}
                            {nextLessonId &&
                                (!nextLessonLocked ? (
                                    <Link
                                        href={route('learn.show', [
                                            course.slug,
                                            nextLessonId,
                                        ])}
                                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                    >
                                        Next lesson &rarr;
                                    </Link>
                                ) : (
                                    <span
                                        aria-disabled="true"
                                        title="Complete this lesson to unlock the next one"
                                        className="cursor-not-allowed rounded-md bg-gray-200 px-4 py-2 text-sm font-medium text-gray-400 dark:bg-gray-700 dark:text-gray-500"
                                    >
                                        Next lesson &rarr;
                                    </span>
                                ))}
                        </div>

                        <LessonDiscussion
                            lessonId={lesson.id}
                            comments={comments}
                            currentUserId={currentUserId}
                            canModerateComments={canModerateComments}
                        />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
