import React from "react";

/**
 * MobileBackdrop Component
 * A semi-transparent overlay that appears behind the mobile sidebar
 * @param {boolean} isOpen - Controls visibility of the backdrop
 * @param {function} onClick - Handler for backdrop clicks (closes menu)
 */
export default function MobileBackdrop({ isOpen, onClick }) {
    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden animate-fade-in print:hidden"
            onClick={onClick}
            aria-hidden="true"
        />
    );
}
