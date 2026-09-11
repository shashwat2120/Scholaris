import { forwardRef, useState } from 'react';
import TextInput from '@/Components/TextInput';
import { EyeIcon, EyeSlashIcon } from '@/Components/Icons';

export default forwardRef(function PasswordInput(
    { className = '', ...props },
    ref,
) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <TextInput
                {...props}
                ref={ref}
                type={visible ? 'text' : 'password'}
                className={`pr-10 ${className}`}
            />

            <button
                type="button"
                tabIndex={-1}
                onClick={() => setVisible((current) => !current)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300"
                aria-label={visible ? 'Hide password' : 'Show password'}
            >
                {visible ? <EyeSlashIcon /> : <EyeIcon />}
            </button>
        </div>
    );
});
