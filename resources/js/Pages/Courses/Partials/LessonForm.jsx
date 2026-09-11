import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import { useForm } from '@inertiajs/react';

export default function LessonForm({ moduleId, lesson, onDone }) {
    const { data, setData, post, processing, errors } = useForm({
        title: lesson?.title ?? '',
        content_type: lesson?.content_type ?? 'text',
        content_body: lesson?.content_body ?? '',
        video_url: lesson?.video_url ?? '',
        video_duration_seconds: lesson?.video_duration_seconds ?? '',
        video_captions: null,
        resource: null,
        _method: lesson ? 'put' : 'post',
    });

    const submit = (e) => {
        e.preventDefault();
        const url = lesson
            ? route('lessons.update', lesson.id)
            : route('lessons.store', moduleId);

        post(url, {
            forceFormData: true,
            onSuccess: onDone,
        });
    };

    return (
        <form onSubmit={submit} className="space-y-3 rounded-md border border-indigo-200 bg-indigo-50/40 p-3 dark:border-indigo-900 dark:bg-indigo-900/40">
            <div>
                <InputLabel
                    htmlFor={`lesson-title-${moduleId}`}
                    value="Lesson title"
                />
                <input
                    id={`lesson-title-${moduleId}`}
                    type="text"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    required
                    className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
                <InputError message={errors.title} className="mt-1" />
            </div>

            <fieldset>
                <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Content type
                </legend>
                <div className="mt-1 flex gap-4">
                    {['text', 'video', 'resource'].map((type) => (
                        <label
                            key={type}
                            className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400"
                        >
                            <input
                                type="radio"
                                name={`content_type-${moduleId}-${lesson?.id ?? 'new'}`}
                                value={type}
                                checked={data.content_type === type}
                                onChange={(e) =>
                                    setData('content_type', e.target.value)
                                }
                            />
                            {type}
                        </label>
                    ))}
                </div>
            </fieldset>

            {data.content_type === 'text' && (
                <div>
                    <InputLabel
                        htmlFor={`lesson-body-${moduleId}`}
                        value="Lesson text"
                    />
                    <textarea
                        id={`lesson-body-${moduleId}`}
                        value={data.content_body}
                        onChange={(e) =>
                            setData('content_body', e.target.value)
                        }
                        rows={4}
                        className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                    <InputError
                        message={errors.content_body}
                        className="mt-1"
                    />
                </div>
            )}

            {data.content_type === 'video' && (
                <div className="space-y-2">
                    <div>
                        <InputLabel
                            htmlFor={`lesson-video-url-${moduleId}`}
                            value="Video URL (YouTube, Vimeo, or direct link)"
                        />
                        <input
                            id={`lesson-video-url-${moduleId}`}
                            type="url"
                            value={data.video_url}
                            onChange={(e) =>
                                setData('video_url', e.target.value)
                            }
                            placeholder="https://www.youtube.com/watch?v=..."
                            className="mt-1 block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <InputError
                            message={errors.video_url}
                            className="mt-1"
                        />
                    </div>
                    <div>
                        <InputLabel
                            htmlFor={`lesson-video-duration-${moduleId}`}
                            value="Video duration (seconds)"
                        />
                        <input
                            id={`lesson-video-duration-${moduleId}`}
                            type="number"
                            min="1"
                            value={data.video_duration_seconds}
                            onChange={(e) =>
                                setData(
                                    'video_duration_seconds',
                                    e.target.value,
                                )
                            }
                            className="mt-1 block w-32 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Used to calculate student watch progress.
                        </p>
                        <InputError
                            message={errors.video_duration_seconds}
                            className="mt-1"
                        />
                    </div>
                    <div>
                        <InputLabel
                            htmlFor={`lesson-captions-${moduleId}`}
                            value="Captions file (.vtt, optional)"
                        />
                        <input
                            id={`lesson-captions-${moduleId}`}
                            type="file"
                            accept=".vtt"
                            onChange={(e) =>
                                setData(
                                    'video_captions',
                                    e.target.files[0] ?? null,
                                )
                            }
                            className="mt-1 block w-full text-sm text-gray-700 dark:text-gray-300"
                        />
                        <InputError
                            message={errors.video_captions}
                            className="mt-1"
                        />
                    </div>
                </div>
            )}

            {data.content_type === 'resource' && (
                <div>
                    <InputLabel
                        htmlFor={`lesson-resource-${moduleId}`}
                        value="Downloadable file"
                    />
                    <input
                        id={`lesson-resource-${moduleId}`}
                        type="file"
                        onChange={(e) =>
                            setData(
                                'resource',
                                e.target.files[0] ?? null,
                            )
                        }
                        className="mt-1 block w-full text-sm text-gray-700 dark:text-gray-300"
                    />
                    {lesson?.resource_path && (
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            A file is already uploaded. Choose a new file to
                            replace it.
                        </p>
                    )}
                    <InputError message={errors.resource} className="mt-1" />
                </div>
            )}

            <div className="flex gap-3">
                <button
                    type="submit"
                    disabled={processing}
                    className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                    Save lesson
                </button>
                <button
                    type="button"
                    onClick={onDone}
                    className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
}
