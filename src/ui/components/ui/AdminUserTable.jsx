import React from "react";
import { MdDelete, MdAdminPanelSettings } from "react-icons/md";
import { formatDateTime } from "../../utils/dateUtils";

const AdminUserTable = ({ users, onDelete, onUpgrade, loadingId, upgradingId }) => (
    <div className="overflow-x-auto">
        <table className="min-w-full bg-gray-light rounded-xl shadow-md">
            <thead>
                <tr className="text-navy text-left">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Created At</th>
                    <th className="py-3 px-4 text-center">Actions</th>
                </tr>
            </thead>
            <tbody>
                {users.map((user) => (
                    <tr key={user._id} className="border-b border-gray last:border-0 hover:bg-white transition">
                        <td className="py-3 px-4 font-medium text-navy">{user.name}</td>
                        <td className="py-3 px-4 text-gray-dark">{user.email}</td>
                        <td className="py-3 px-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${user.role === "admin" ? "bg-lightblue text-white" : "bg-gray text-navy"}`}>
                                {user.role}
                            </span>
                        </td>
                        <td className="py-3 px-4 text-gray-dark">{formatDateTime(new Date(user.createdAt))}</td>
                        <td className="py-3 px-4 flex gap-2 justify-center">
                            <button
                                className="flex items-center gap-1 px-3 py-1 rounded-lg bg-error text-white font-semibold hover:bg-error-dark focus:ring-2 focus:ring-error transition disabled:opacity-60"
                                onClick={() => onDelete(user)}
                                disabled={user.role === "admin" || loadingId === user._id}
                                title={user.role === "admin" ? "Cannot delete admin" : "Delete user"}
                            >
                                {loadingId === user._id ? (
                                    <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                                    </svg>
                                ) : (
                                    <MdDelete size={20} className="text-white" />
                                )}
                                <span className="hidden md:inline">Delete</span>
                            </button>
                            {user.role !== "admin" && (
                                <button
                                    className="flex items-center gap-1 px-3 py-1 rounded-lg bg-lightblue hover:bg-lightblue-dark text-white font-semibold focus:ring-2 focus:ring-lightblue transition disabled:opacity-60"
                                    onClick={() => onUpgrade(user)}
                                    disabled={upgradingId === user._id}
                                    title="Upgrade to admin"
                                >
                                    {upgradingId === user._id ? (
                                        <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"></path>
                                        </svg>
                                    ) : (
                                        <MdAdminPanelSettings size={20} className="text-white" />
                                    )}
                                    <span className="hidden md:inline">Make Admin</span>
                                </button>
                            )}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default AdminUserTable;