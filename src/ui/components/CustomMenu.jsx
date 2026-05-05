import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";


const menuItems = [
    {
        label: "File",
        submenu: [
            { label: "Home", route: "/" },
            { label: "Login", route: "/login" },
            { label: "Register", route: "/register" },
            { label: "Reset Password", route: "/request-reset-password" },
            { label: "Profile", route: "/profile" },
        ],
    },
    {
        label: "Insert",
        submenu: [
            { label: "New Invoice", route: "/billing/new-invoice" },
            { label: "New Expense", route: "/expenses/create" },
            { label: "New Patient", route: "/patients/create" },
            { label: "New Medicine", route: "/medicines/new" },
            { label: "New Lab Test", route: "/labtests/new" },
        ],
    },
    {
        label: "Service",
        submenu: [
            { label: "All Invoice", route: "/invoices" },
            { label: "All Expense", route: "/expenses" },
            { label: "All Income", route: "/incomes" },
            { label: "All Patient", route: "/patients" },
            { label: "All Medicine", route: "/medicines" },
            { label: "All Lab Test", route: "/labtests" },
            { label: "Expired Medicine", route: "/medicines/expired" },
        ],
    },
    {
        label: "Admin",
        submenu: [
            { label: "Make Admin", route: "/admin" },
            { label: "Profit & Loss Report", route: "/profit-loss" },
        ],
    },
];


export default function CustomMenu({ isOpen, onClose }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [hovered, setHovered] = useState({ section: null, item: null });

    // Handle Exit action (simulate app quit)
    const handleAction = (action) => {
        if (action === "exit") {
            if (window.electronAPI?.quitApp) {
                window.electronAPI.quitApp();
            } else {
                window.close();
            }
        }
    };

    // Handle navigation and close mobile menu
    const handleNavigate = (route) => {
        navigate(route);
        if (onClose) {
            onClose(); // Close mobile menu after navigation
        }
    };

    // Close menu on route change (for mobile)
    useEffect(() => {
        if (onClose) {
            onClose();
        }
    }, [location.pathname]);

    // Prevent body scroll when mobile menu is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    return (
        <div
            className={`
                fixed lg:static
                top-0 left-0
                w-56 lg:w-56
                h-full
                bg-[#222]
                z-40
                flex flex-col
                pt-5
                overflow-y-auto
                transition-transform duration-300 ease-in-out
                print:hidden
                ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            `}
        >
            {menuItems.map((section, sIdx) => (
                <div key={section.label} className="mb-3">
                    <div className="text-[#ffd700] font-bold text-base px-6 py-1 tracking-wide">
                        {section.label}
                    </div>
                    {section.submenu.map((item, iIdx) => {
                        if (item.type === "separator") {
                            return <div key={iIdx} className="border-t border-[#444] my-2" />;
                        }
                        const isActive = item.route && location.pathname === item.route;
                        const isHovered = hovered.section === sIdx && hovered.item === iIdx;
                        return (
                            <div
                                key={item.label}
                                className={`
                                    text-[15px] px-8 py-3 cursor-pointer
                                    transition-all duration-200
                                    ${isActive
                                        ? 'bg-[#ffd700] text-[#222] font-bold'
                                        : isHovered
                                            ? 'bg-[#444] text-[#ffd700]'
                                            : 'text-white'
                                    }
                                `}
                                onClick={() => item.route ? handleNavigate(item.route) : handleAction(item.action)}
                                onMouseEnter={() => setHovered({ section: sIdx, item: iIdx })}
                                onMouseLeave={() => setHovered({ section: null, item: null })}
                            >
                                {item.label}
                            </div>
                        );
                    })}
                </div>
            ))}
        </div>
    );
}
