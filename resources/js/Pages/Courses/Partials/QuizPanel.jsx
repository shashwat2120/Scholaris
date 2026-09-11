import InputError from '@/Components/InputError';
import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import QuestionPanel from './QuestionPanel';

function QuizForm({ moduleId, quiz, onDone }) {
    const { data, setData, post, patch, processing, errors } = useForm({
        title: quiz?.title ?? '',
        pass_score_percent: quiz?.pass_score_percent ?? 70,
    });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: onDone };
        if (quiz) {
            patch(route('quizzes.update', quiz.id), opts);
        } else {
            post(route('quizzes.store', moduleId), opts);
        }
    };

    return (
        <form onSubmit={submit} className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
                <input
                    type="text"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder="Quiz title"
                    aria-label="Quiz title"
                    required
                    className="min-w-0 flex-1 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                />
                <label className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                    Pass %
                    <input
                        type="number"
                        min="0"
                        max="100"
                        value={data.pass_score_percent}
                        onChange={(e) =>
                            setData('pass_score_percent', e.target.value)
                        }
                        className="w-16 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                </label>
                <button
                    type="submit"
                    disabled={processing}
                    className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                    Save
                </button>
                {quiz && (
                    <button
                        type="button"
                        onClick={onDone}
                        className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                    >
                        Cancel
                    </button>
                )}
            </div>
            <InputError message={errors.title} />
            <InputError message={errors.pass_score_percent} />
        </form>
    );
}

export default function QuizPanel({ module }) {
    const [editing, setEditing] = useState(false);
    const [addingQuestion, setAddingQuestion] = useState(false);
    const [questionText, setQuestionText] = useState('');
    const quiz = module.quiz;

    const addQuestion = (e) => {
        e.preventDefault();
        router.post(
            route('questions.store', quiz.id),
            { question_text: questionText },
            {
                onSuccess: () => {
                    setQuestionText('');
                    setAddingQuestion(false);
                },
            },
        );
    };

    const deleteQuiz = () => {
        if (
            !confirm(
                'Delete this quiz and all its questions? This cannot be undone.',
            )
        )
            return;
        router.delete(route('quizzes.destroy', quiz.id));
    };

    if (!quiz) {
        return (
            <div className="mt-3 rounded-md bg-gray-50 p-3 dark:bg-gray-900">
                <p className="mb-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                    No quiz yet for this module
                </p>
                <QuizForm moduleId={module.id} />
            </div>
        );
    }

    return (
        <div className="mt-3 rounded-md bg-gray-50 p-3 dark:bg-gray-900">
            <div className="flex items-start justify-between gap-2">
                {editing ? (
                    <QuizForm
                        moduleId={module.id}
                        quiz={quiz}
                        onDone={() => setEditing(false)}
                    />
                ) : (
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        Quiz: {quiz.title}{' '}
                        <span className="font-normal text-gray-500 dark:text-gray-400">
                            (pass {quiz.pass_score_percent}%)
                        </span>
                    </p>
                )}
                {!editing && (
                    <div className="flex shrink-0 gap-3">
                        <button
                            onClick={() => setEditing(true)}
                            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            Edit
                        </button>
                        <button
                            onClick={deleteQuiz}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <div className="mt-2 space-y-2">
                {quiz.questions.map((question, index) => (
                    <QuestionPanel
                        key={question.id}
                        question={question}
                        index={index}
                    />
                ))}
            </div>

            {addingQuestion ? (
                <form onSubmit={addQuestion} className="mt-2 flex gap-2">
                    <input
                        type="text"
                        value={questionText}
                        onChange={(e) => setQuestionText(e.target.value)}
                        placeholder="Question text"
                        aria-label="New question text"
                        required
                        className="flex-1 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    />
                    <button
                        type="submit"
                        className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                        Add
                    </button>
                    <button
                        type="button"
                        onClick={() => setAddingQuestion(false)}
                        className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                    >
                        Cancel
                    </button>
                </form>
            ) : (
                <button
                    onClick={() => setAddingQuestion(true)}
                    className="mt-2 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                    + Add question
                </button>
            )}
        </div>
    );
}
