import React from "react";

const DeleteConfirmationModal = ({ open, onClose, onConfirm, loading }) => {
    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
            <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
                <h2 className="text-lg font-bold text-navy mb-4">Delete Lab Test</h2>
                <p className="mb-6 text-gray-dark">Are you sure you want to delete this lab test? This action cannot be undone.</p>
                <div className="flex justify-end gap-3">
                    <button
                        className="bg-gray hover:bg-gray-dark text-navy font-semibold px-4 py-2 rounded"
                        onClick={onClose}
                        disabled={loading}
                    >
                        Cancel
                    </button>
                    <button
                        className="bg-error hover:bg-error text-white font-semibold px-4 py-2 rounded"
                        onClick={onConfirm}
                        disabled={loading}
                    >
                        {loading ? "Deleting..." : "Delete"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteConfirmationModal;
