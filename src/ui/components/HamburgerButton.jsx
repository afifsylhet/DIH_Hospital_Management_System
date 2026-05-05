import React from "react";

/**
 * HamburgerButton Component
 * A responsive hamburger menu button that transforms into an X when active
 * @param {boolean} isOpen - Controls the button's visual state
 * @param {function} onClick - Handler for button clicks
 */
export default function HamburgerButton({ isOpen, onClick }) {
    return (
        <button
            onClick={onClick}
            className="fixed top-4 left-4 z-50 p-2 rounded-md bg-navy hover:bg-lightblue-dark transition-colors duration-200 lg:hidden print:hidden"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
        >
            <div className="w-6 h-5 flex flex-col justify-between">
                {/* Top bar */}
                <span
                    className={`block h-0.5 w-full bg-white transition-all duration-300 origin-center ${isOpen ? "rotate-45 translate-y-2" : ""
                        }`}
                />
                {/* Middle bar */}
                <span
                    className={`block h-0.5 w-full bg-white transition-all duration-300 ${isOpen ? "opacity-0 scale-0" : "opacity-100 scale-100"
                        }`}
                />
                {/* Bottom bar */}
                <span
                    className={`block h-0.5 w-full bg-white transition-all duration-300 origin-center ${isOpen ? "-rotate-45 -translate-y-2" : ""
                        }`}
                />
            </div>
        </button>
    );
}
