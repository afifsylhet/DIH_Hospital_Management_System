import React from "react";

const Modal = ({ open, title, children, onClose, actions, width }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
            <div
                className="bg-white rounded-xl shadow-lg p-6 w-full"
                style={{ maxWidth: width || '36rem' }}
            >
                <div className="flex items-center mb-4">
                    <h3 className="text-lg font-bold text-navy">{title}</h3>
                </div>
                <div className="mb-6">{children}</div>
                <div className="flex justify-end gap-3">{actions}</div>
            </div>
        </div>
    );
};

export default Modal;
