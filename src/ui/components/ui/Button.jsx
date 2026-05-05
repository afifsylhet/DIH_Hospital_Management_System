import React from "react";

const colorMap = {
    primary: "bg-lightblue hover:bg-lightblue-dark text-white",
    success: "bg-green hover:bg-green-dark text-white",
    danger: "bg-error hover:bg-error-dark text-white",
    warning: "bg-warning text-white",
    default: "bg-gray text-navy hover:bg-gray-dark hover:text-white",
};

const Button = ({
    children,
    type = "button",
    variant = "primary",
    className = "",
    loading = false,
    disabled = false,
    ...props
}) => (
    <button
        type={type}
        className={`rounded-lg px-4 py-2 font-semibold shadow transition flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${colorMap[variant] || colorMap.primary} ${className}`}
        disabled={disabled || loading}
        {...props}
    >
        {loading && (
            <svg className="animate-spin h-5 w-5 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
            </svg>
        )}
        {children}
    </button>
);

export default Button;
