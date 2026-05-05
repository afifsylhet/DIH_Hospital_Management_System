import React from "react";

const FormSelect = ({ label, error, children, className = "", ...props }) => (
    <div className="mb-4">
        {label && <label className="block text-sm font-medium text-navy mb-1">{label}</label>}
        <select
            className={`w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy transition ${error ? "border-error" : ""} ${className}`}
            {...props}
        >
            {children}
        </select>
        {error && <div className="text-error text-xs mt-1">{error}</div>}
    </div>
);

export default FormSelect;
