import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';

function Comment({ comment, lessonId, currentUserId, canModerateComments, onReply }) {
    const canDelete =
        comment.user.id === currentUserId || canModerateComments;

    const destroy = () => {
        router.delete(route('lesson-comments.destroy', comment.id), {
            preserveScroll: true,
        });
    };

    return (
        <li>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {comment.user.name}
                    </span>
                    {comment.user.is_instructor && (
                        <span className="ms-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300">
                            Instructor
                        </span>
                    )}
                    <span className="ms-2 text-xs text-gray-500 dark:text-gray-400">
                        {comment.created_at}
                    </span>
                </div>
            </div>
            <p className="mt-1 text-sm text-gray-700 dark:text-gray-300">{comment.body}</p>
            <div className="mt-1 flex gap-3 text-xs">
                <button
                    onClick={() => onReply(comment.id)}
                    className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                    Reply
                </button>
                {canDelete && (
                    <button
                        onClick={destroy}
                        className="font-medium text-red-700 hover:underline dark:text-red-400"
                    >
                        Delete
                    </button>
                )}
            </div>

            {comment.replies.length > 0 && (
                <ul className="mt-3 ms-6 space-y-4 border-s border-gray-100 ps-4 dark:border-gray-700">
                    {comment.replies.map((reply) => (
                        <Comment
                            key={reply.id}
                            comment={reply}
                            lessonId={lessonId}
                            currentUserId={currentUserId}
                            canModerateComments={canModerateComments}
                            onReply={onReply}
                        />
                    ))}
                </ul>
            )}
        </li>
    );
}

export default function LessonDiscussion({
    lessonId,
    comments,
    currentUserId,
    canModerateComments,
}) {
    const [replyingTo, setReplyingTo] = useState(null);

    const {
        data,
        setData,
        post,
        processing,
        errors,
        reset,
    } = useForm({ body: '', parent_id: null });

    const submit = (e) => {
        e.preventDefault();
        post(route('lesson-comments.store', lessonId), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setReplyingTo(null);
            },
        });
    };

    const startReply = (commentId) => {
        setReplyingTo(commentId);
        setData('parent_id', commentId);
    };

    const cancelReply = () => {
        setReplyingTo(null);
        setData('parent_id', null);
        reset('body');
    };

    return (
        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100 dark:bg-gray-800 dark:ring-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Questions &amp; discussion
            </h2>

            {comments.length === 0 ? (
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                    No questions yet on this lesson. Be the first to ask.
                </p>
            ) : (
                <ul className="mt-4 space-y-5">
                    {comments.map((comment) => (
                        <Comment
                            key={comment.id}
                            comment={comment}
                            lessonId={lessonId}
                            currentUserId={currentUserId}
                            canModerateComments={canModerateComments}
                            onReply={startReply}
                        />
                    ))}
                </ul>
            )}

            <form onSubmit={submit} className="mt-6">
                <label
                    htmlFor="lesson-comment-body"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    {replyingTo ? 'Write a reply' : 'Ask a question'}
                </label>
                <textarea
                    id="lesson-comment-body"
                    value={data.body}
                    onChange={(e) => setData('body', e.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-md border-gray-300 text-sm shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100"
                    aria-describedby={
                        errors.body ? 'lesson-comment-error' : undefined
                    }
                />
                {errors.body && (
                    <p
                        id="lesson-comment-error"
                        role="alert"
                        className="mt-1 text-sm text-red-600 dark:text-red-400"
                    >
                        {errors.body}
                    </p>
                )}

                <div className="mt-3 flex gap-3">
                    <button
                        type="submit"
                        disabled={processing || !data.body.trim()}
                        className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                    >
                        {replyingTo ? 'Post reply' : 'Post question'}
                    </button>
                    {replyingTo && (
                        <button
                            type="button"
                            onClick={cancelReply}
                            className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                        >
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </div>
    );
}
