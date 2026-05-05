import React from "react";

const Button = ({
    children,
    type = "button",
    onClick,
    loading = false,
    disabled = false,
    className = "",
    ...props
}) => (
    <button
        type={type}
        onClick={onClick}
        disabled={disabled || loading}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-lightblue hover:bg-lightblue-dark text-white font-semibold shadow transition disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
        {...props}
    >
        {loading && (
            <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
        )}
        {children}
    </button>
);

export default Button;
