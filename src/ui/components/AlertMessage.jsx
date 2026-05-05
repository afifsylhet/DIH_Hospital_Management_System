import React from "react";

const colorMap = {
    success: "bg-green text-white border-green-dark",
    error: "bg-error text-white border-error",
    warning: "bg-warning text-navy border-warning",
};

const AlertMessage = ({ type = "success", message, className = "" }) => {
    if (!message) return null;
    return (
        <div className={`w-full border-l-4 p-3 mb-4 rounded-lg shadow-sm ${colorMap[type] || colorMap.success} ${className}`}>
            {message}
        </div>
    );
};

export default AlertMessage;
