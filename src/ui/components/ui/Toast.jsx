import React from "react";

const Toast = ({ type = "success", message, onClose }) => {
    if (!message) return null;
    const color = type === "error" ? "bg-error text-white" : "bg-green text-white";
    return (
        <div className={`fixed top-6 right-6 z-50 px-6 py-3 rounded-lg shadow-lg ${color} flex items-center gap-3`}>
            <span>{message}</span>
            <button onClick={onClose} className="ml-2 text-lg font-bold">&times;</button>
        </div>
    );
};

export default Toast;
