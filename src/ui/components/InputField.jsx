import React from "react";

const InputField = ({
    label,
    icon: Icon,
    type = "text",
    name,
    value,
    onChange,
    placeholder,
    autoComplete,
    required = false,
    disabled = false,
    ...props
}) => (
    <div className="mb-4">
        {label && (
            <label className="block text-sm font-medium text-navy mb-1" htmlFor={name}>
                {label}
            </label>
        )}
        <div className="relative">
            {Icon && (
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Icon size={20} />
                </span>
            )}
            <input
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                disabled={disabled}
                className={`w-full pl-${Icon ? "10" : "4"} pr-4 py-2 rounded-lg border border-gray focus:border-lightblue focus:outline-none bg-gray-light text-navy transition disabled:bg-gray disabled:cursor-not-allowed`}
                {...props}
            />
        </div>
    </div>
);

export default InputField;
