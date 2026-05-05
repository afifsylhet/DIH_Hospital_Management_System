import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import AdminUserTable from "../components/ui/AdminUserTable";
import ConfirmModal from "../components/ui/ConfirmModal";
import AlertMessage from "../components/ui/AlertMessage";
import { MdCheckCircle, MdError } from "react-icons/md";

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alert, setAlert] = useState({ type: "", message: "" });
    const [modal, setModal] = useState({ open: false, user: null });
    const [loadingId, setLoadingId] = useState(null);
    const [upgradingId, setUpgradingId] = useState(null);
    const { user } = useUser();

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem("token");
            const res = await axios.get("/api/admin/users", {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            setUsers(res.data);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Failed to fetch users." });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
        // eslint-disable-next-line
    }, []);

    const handleDelete = (user) => {
        setModal({ open: true, user });
    };

    const confirmDelete = async () => {
        const user = modal.user;
        setLoadingId(user._id);
        setAlert({ type: "", message: "" });
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`/api/admin/user/${user._id}`, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            setAlert({ type: "success", message: `${user.name} deleted successfully.` });
            setUsers((prev) => prev.filter((u) => u._id !== user._id));
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Delete failed." });
        } finally {
            setLoadingId(null);
            setModal({ open: false, user: null });
        }
    };

    const handleUpgrade = async (user) => {
        setUpgradingId(user._id);
        setAlert({ type: "", message: "" });
        try {
            const token = localStorage.getItem("token");
            await axios.put(`/api/admin/user/${user._id}/upgrade`, {}, {
                headers: { Authorization: `Bearer ${token}` },
                withCredentials: true,
            });
            setAlert({ type: "success", message: `${user.name} upgraded to admin.` });
            setUsers((prev) => prev.map((u) => u._id === user._id ? { ...u, role: "admin" } : u));
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Upgrade failed." });
        } finally {
            setUpgradingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light flex items-center justify-center py-10 px-2">
            <div className="w-full max-w-5xl mx-auto p-6 bg-white rounded-xl shadow-md">
                <h1 className="text-3xl font-bold text-navy mb-6 text-center">Admin Dashboard</h1>
                <AlertMessage type={alert.type} message={alert.message} />
                {loading ? (
                    <div className="text-center py-10 text-gray-dark">Loading users...</div>
                ) : (
                    <AdminUserTable
                        users={users}
                        onDelete={user?.role === "admin" ? handleDelete : undefined}
                        onUpgrade={user?.role === "admin" ? handleUpgrade : undefined}
                        loadingId={loadingId}
                        upgradingId={upgradingId}
                    />
                )}
                <ConfirmModal
                    open={modal.open}
                    title="Delete User"
                    message={`Are you sure you want to delete ${modal.user?.name}? This action cannot be undone.`}
                    onConfirm={user?.role === "admin" ? confirmDelete : undefined}
                    onCancel={() => setModal({ open: false, user: null })}
                    loading={!!loadingId}
                />
            </div>
        </div>
    );
};

export default AdminDashboard;
