import { router } from '@inertiajs/react';
import { useState } from 'react';
import LessonForm from './LessonForm';
import QuizPanel from './QuizPanel';

const contentTypeLabels = {
    text: 'Text',
    video: 'Video',
    resource: 'Resource',
};

export default function ModulePanel({ module, canEdit }) {
    const [editingTitle, setEditingTitle] = useState(false);
    const [title, setTitle] = useState(module.title);
    const [addingLesson, setAddingLesson] = useState(false);
    const [editingLessonId, setEditingLessonId] = useState(null);

    const saveTitle = () => {
        router.put(
            route('modules.update', module.id),
            { title },
            { onSuccess: () => setEditingTitle(false) },
        );
    };

    const deleteModule = () => {
        if (
            !confirm(
                `Delete module "${module.title}" and all its lessons/quiz? This cannot be undone.`,
            )
        )
            return;
        router.delete(route('modules.destroy', module.id));
    };

    const deleteLesson = (lesson) => {
        if (!confirm(`Delete lesson "${lesson.title}"?`)) return;
        router.delete(route('lessons.destroy', lesson.id));
    };

    return (
        <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
            <div className="flex items-start justify-between gap-2">
                {editingTitle ? (
                    <div className="flex flex-1 items-center gap-2">
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            aria-label="Module title"
                            className="flex-1 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <button
                            onClick={saveTitle}
                            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            Save
                        </button>
                        <button
                            onClick={() => setEditingTitle(false)}
                            className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                        >
                            Cancel
                        </button>
                    </div>
                ) : (
                    <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                        {module.title}
                    </h3>
                )}

                {canEdit && !editingTitle && (
                    <div className="flex shrink-0 gap-3">
                        <button
                            onClick={() => setEditingTitle(true)}
                            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            Edit
                        </button>
                        <button
                            onClick={deleteModule}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <ul className="mt-3 space-y-2">
                {module.lessons.map((lesson) =>
                    editingLessonId === lesson.id ? (
                        <li key={lesson.id}>
                            <LessonForm
                                moduleId={module.id}
                                lesson={lesson}
                                onDone={() => setEditingLessonId(null)}
                            />
                        </li>
                    ) : (
                        <li
                            key={lesson.id}
                            className="flex items-center justify-between rounded-md bg-gray-50 px-3 py-2 text-sm dark:bg-gray-900 dark:text-gray-200"
                        >
                            <span>
                                {lesson.title}{' '}
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    ({contentTypeLabels[lesson.content_type]})
                                </span>
                            </span>
                            {canEdit && (
                                <span className="flex gap-3 text-xs">
                                    <button
                                        onClick={() =>
                                            setEditingLessonId(lesson.id)
                                        }
                                        className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                    >
                                        Edit
                                    </button>
                                    <button
                                        onClick={() => deleteLesson(lesson)}
                                        className="font-medium text-red-600 hover:underline dark:text-red-400"
                                    >
                                        Delete
                                    </button>
                                </span>
                            )}
                        </li>
                    ),
                )}
            </ul>

            {canEdit &&
                (addingLesson ? (
                    <div className="mt-2">
                        <LessonForm
                            moduleId={module.id}
                            onDone={() => setAddingLesson(false)}
                        />
                    </div>
                ) : (
                    <button
                        onClick={() => setAddingLesson(true)}
                        className="mt-2 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        + Add lesson
                    </button>
                ))}

            {canEdit && <QuizPanel module={module} />}
        </div>
    );
}
