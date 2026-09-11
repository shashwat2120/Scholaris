import InputError from '@/Components/InputError';
import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';

function OptionForm({ questionId, option, onDone }) {
    const { data, setData, post, patch, processing, errors } = useForm({
        option_text: option?.option_text ?? '',
        is_correct: option?.is_correct ?? false,
    });

    const submit = (e) => {
        e.preventDefault();
        const opts = { onSuccess: onDone };
        if (option) {
            patch(route('question-options.update', option.id), opts);
        } else {
            post(route('question-options.store', questionId), opts);
        }
    };

    return (
        <form
            onSubmit={submit}
            className="flex flex-wrap items-center gap-2 py-1"
        >
            <input
                type="text"
                value={data.option_text}
                onChange={(e) => setData('option_text', e.target.value)}
                placeholder="Option text"
                aria-label="Option text"
                required
                className="min-w-0 flex-1 rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
            />
            <label className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                <input
                    type="checkbox"
                    checked={data.is_correct}
                    onChange={(e) => setData('is_correct', e.target.checked)}
                />
                Correct
            </label>
            <button
                type="submit"
                disabled={processing}
                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
                Save
            </button>
            {option && (
                <button
                    type="button"
                    onClick={onDone}
                    className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                >
                    Cancel
                </button>
            )}
            <InputError message={errors.option_text} className="w-full" />
        </form>
    );
}

export default function QuestionPanel({ question, index }) {
    const [editingText, setEditingText] = useState(false);
    const [text, setText] = useState(question.question_text);
    const [addingOption, setAddingOption] = useState(false);
    const [editingOptionId, setEditingOptionId] = useState(null);

    const saveText = () => {
        router.put(
            route('questions.update', question.id),
            { question_text: text },
            { onSuccess: () => setEditingText(false) },
        );
    };

    const deleteQuestion = () => {
        if (!confirm('Delete this question and its options?')) return;
        router.delete(route('questions.destroy', question.id));
    };

    const deleteOption = (option) => {
        if (!confirm(`Delete option "${option.option_text}"?`)) return;
        router.delete(route('question-options.destroy', option.id));
    };

    return (
        <div className="rounded-md border border-gray-200 p-3 dark:border-gray-700">
            <div className="flex items-start justify-between gap-2">
                {editingText ? (
                    <div className="flex-1">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            rows={2}
                            className="block w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                        />
                        <div className="mt-1 flex gap-3">
                            <button
                                onClick={saveText}
                                className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                            >
                                Save
                            </button>
                            <button
                                onClick={() => setEditingText(false)}
                                className="text-xs text-gray-500 hover:underline dark:text-gray-400"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : (
                    <p className="flex-1 text-sm font-medium text-gray-900 dark:text-gray-100">
                        {index + 1}. {question.question_text}
                    </p>
                )}

                {!editingText && (
                    <div className="flex shrink-0 gap-3">
                        <button
                            onClick={() => setEditingText(true)}
                            className="text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                        >
                            Edit
                        </button>
                        <button
                            onClick={deleteQuestion}
                            className="text-xs font-medium text-red-600 hover:underline dark:text-red-400"
                        >
                            Delete
                        </button>
                    </div>
                )}
            </div>

            <ul className="mt-2 space-y-1 ps-4">
                {question.options.map((option) =>
                    editingOptionId === option.id ? (
                        <li key={option.id}>
                            <OptionForm
                                questionId={question.id}
                                option={option}
                                onDone={() => setEditingOptionId(null)}
                            />
                        </li>
                    ) : (
                        <li
                            key={option.id}
                            className="flex items-center justify-between gap-2 text-sm"
                        >
                            <span
                                className={
                                    option.is_correct
                                        ? 'font-medium text-green-700 dark:text-green-400'
                                        : 'text-gray-700 dark:text-gray-300'
                                }
                            >
                                {option.is_correct ? '✓ ' : ''}
                                {option.option_text}
                            </span>
                            <span className="flex gap-2 text-xs">
                                <button
                                    onClick={() =>
                                        setEditingOptionId(option.id)
                                    }
                                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                    Edit
                                </button>
                                <button
                                    onClick={() => deleteOption(option)}
                                    className="font-medium text-red-600 hover:underline dark:text-red-400"
                                >
                                    Delete
                                </button>
                            </span>
                        </li>
                    ),
                )}
            </ul>

            {addingOption ? (
                <div className="mt-2 ps-4">
                    <OptionForm
                        questionId={question.id}
                        onDone={() => setAddingOption(false)}
                    />
                </div>
            ) : (
                <button
                    onClick={() => setAddingOption(true)}
                    className="mt-2 ps-4 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                    + Add option
                </button>
            )}
        </div>
    );
}
