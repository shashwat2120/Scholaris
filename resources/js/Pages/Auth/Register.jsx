import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PasswordInput from '@/Components/PasswordInput';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'student',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Register" />

            <h1 className="mb-4 text-xl font-semibold text-gray-900 dark:text-gray-100">
                Register
            </h1>

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        name="name"
                        value={data.name}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        isFocused={true}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        aria-invalid={!!errors.name}
                        aria-describedby={
                            errors.name ? 'name-error' : undefined
                        }
                    />

                    <InputError
                        id="name-error"
                        message={errors.name}
                        className="mt-2"
                    />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        aria-invalid={!!errors.email}
                        aria-describedby={
                            errors.email ? 'email-error' : undefined
                        }
                    />

                    <InputError
                        id="email-error"
                        message={errors.email}
                        className="mt-2"
                    />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Password" />

                    <PasswordInput
                        id="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                        aria-invalid={!!errors.password}
                        aria-describedby={
                            errors.password ? 'password-error' : undefined
                        }
                    />

                    <InputError
                        id="password-error"
                        message={errors.password}
                        className="mt-2"
                    />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirm Password"
                    />

                    <PasswordInput
                        id="password_confirmation"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        required
                        aria-invalid={!!errors.password_confirmation}
                        aria-describedby={
                            errors.password_confirmation
                                ? 'password_confirmation-error'
                                : undefined
                        }
                    />

                    <InputError
                        id="password_confirmation-error"
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <fieldset className="mt-4">
                    <legend className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        I am signing up as a
                    </legend>

                    <div
                        className="mt-2 space-y-2"
                        aria-describedby={
                            errors.role ? 'role-error' : undefined
                        }
                    >
                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="role"
                                value="student"
                                checked={data.role === 'student'}
                                onChange={(e) => setData('role', e.target.value)}
                                className="text-indigo-600 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700"
                            />
                            <span className="ms-2 text-sm text-gray-600 dark:text-gray-400">
                                Student &mdash; browse and enroll in courses
                            </span>
                        </label>

                        <label className="flex items-center">
                            <input
                                type="radio"
                                name="role"
                                value="instructor"
                                checked={data.role === 'instructor'}
                                onChange={(e) => setData('role', e.target.value)}
                                className="text-indigo-600 focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700"
                            />
                            <span className="ms-2 text-sm text-gray-600 dark:text-gray-400">
                                Instructor &mdash; create and teach courses
                                (requires admin approval before you can log
                                in)
                            </span>
                        </label>
                    </div>

                    <InputError
                        id="role-error"
                        message={errors.role}
                        className="mt-2"
                    />
                </fieldset>

                <div className="mt-4 flex items-center justify-end">
                    <Link
                        href={route('login')}
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:text-gray-400 dark:hover:text-gray-100 dark:focus:ring-offset-gray-800"
                    >
                        Already registered?
                    </Link>

                    <PrimaryButton className="ms-4" disabled={processing}>
                        Register
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
