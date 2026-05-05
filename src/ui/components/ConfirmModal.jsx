import React from "react";
import { MdWarning } from "react-icons/md";

const ConfirmModal = ({ open, title, message, onConfirm, onCancel, loading }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
            <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
                <div className="flex items-center mb-4">
                    <MdWarning className="text-warning text-3xl mr-2" />
                    <h3 className="text-lg font-bold text-navy">{title}</h3>
                </div>
                <p className="text-gray-dark mb-6">{message}</p>
                <div className="flex justify-end gap-3">
                    <button
                        className="px-4 py-2 rounded-lg bg-gray text-navy font-semibold hover:bg-gray-dark hover:text-white transition"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        className="px-4 py-2 rounded-lg bg-error text-white font-semibold hover:bg-error-dark transition flex items-center gap-2 disabled:opacity-60"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading && (
                            <svg className="animate-spin h-5 w-5 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                            </svg>
                        )}
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
