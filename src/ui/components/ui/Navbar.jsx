import React from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "./Button";
import LogoutButton from "./LogoutButton";

const Navbar = () => {
    const location = useLocation();
    return (
        <nav className="bg-white shadow mb-8 print:hidden">
            <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
                <Link to="/" className="text-xl font-bold text-navy">Hospital Management</Link>
                <div className="flex items-center gap-4">
                    <Link to="/invoices" className={`font-medium ${location.pathname.startsWith("/invoices") ? "text-lightblue" : "text-navy"}`}>Invoices</Link>
                    <Link to="/incomes" className={`font-medium ${location.pathname.startsWith("/incomes") ? "text-lightblue" : "text-navy"}`}>Incomes</Link>
                    <Link to="/medicines" className={`font-medium ${location.pathname.startsWith("/medicines") ? "text-lightblue" : "text-navy"}`}>Medicines</Link>
                    <Link to="/expenses" className={`font-medium ${location.pathname.startsWith("/expenses") ? "text-lightblue" : "text-navy"}`}>Expenses</Link>
                    <Link to="/profile" className={`font-medium ${location.pathname.startsWith("/profile") ? "text-lightblue" : "text-navy"}`}>My Profile</Link>
                    <LogoutButton />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
