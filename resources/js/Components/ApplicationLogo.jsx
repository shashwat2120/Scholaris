export default function ApplicationLogo(props) {
    return (
        <svg
            {...props}
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path
                d="M12 3 1 9l11 6 9-4.909V17h2V9L12 3Z"
                fill="currentColor"
            />
            <path
                d="M5 13.18v4.34C5 19.9 8.13 22 12 22s7-2.1 7-4.48v-4.34l-7 3.82-7-3.82Z"
                fill="currentColor"
            />
        </svg>
    );
}
