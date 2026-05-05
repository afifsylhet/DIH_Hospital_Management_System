import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { MdWarning } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { formatDate } from '../utils/dateUtils';

const ExpiredMedicinesPage = () => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        const fetchExpired = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/medicines");
                const now = new Date();
                const expired = res.data.filter(med => new Date(med.expiryDate) < now);
                setMedicines(expired);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch medicines.");
            } finally {
                setLoading(false);
            }
        };
        fetchExpired();
    }, []);

    const handleDelete = (id) => {
        setDeleteId(id);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`/api/medicines/${deleteId}`);
            setMedicines(prev => prev.filter(med => med._id !== deleteId));
            setSuccess("Medicine deleted successfully!");
            setModalOpen(false);
            setDeleteId(null);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to delete medicine.");
            setModalOpen(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-5xl mx-auto">
                <Card>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-navy flex items-center gap-2">
                            <MdWarning className="text-warning text-2xl" /> Expired Medicines
                        </h1>
                        <Button variant="default" onClick={() => navigate("/medicines")}>Back to Medicines</Button>
                    </div>
                    {success && <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">{success}</div>}
                    {error && <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">{error}</div>}
                    {loading ? (
                        <div className="text-center py-10 text-gray-dark">Loading...</div>
                    ) : error ? (
                        <div className="text-error text-center py-10">{error}</div>
                    ) : medicines.length === 0 ? (
                        <div className="text-center py-10 text-gray-dark">No expired medicines 🎉</div>
                    ) : (
                        <Table
                            columns={[
                                { key: "name", label: "Name" },
                                { key: "purchasePrice", label: "Purchase Price" },
                                { key: "salePrice", label: "Sale Price" },
                                { key: "quantity", label: "Quantity" },
                                { key: "fixedQuantity", label: "Fixed Quantity" },
                                { key: "expiryDate", label: "Expiry Date" },
                                { key: "batchNo", label: "Batch No" },
                                ...(user?.role === "admin" ? [{ key: "actions", label: "Actions" }] : [])
                            ]}
                            data={medicines.map(med => ({
                                ...med,
                                purchasePrice: `৳${typeof med.purchasePrice === "number" ? med.purchasePrice.toFixed(2) : parseFloat(med.purchasePrice || 0).toFixed(2)}`,
                                salePrice: `৳${typeof med.salePrice === "number" ? med.salePrice.toFixed(2) : parseFloat(med.salePrice || 0).toFixed(2)}`,
                                expiryDate: <span className="flex items-center gap-1 text-error font-semibold"><MdWarning className="text-warning" />{formatDate(med.expiryDate)}</span>,
                                actions: user?.role === "admin" ? (
                                    <div className="flex gap-2">
                                        <Button variant="success" onClick={() => navigate(`/medicines/edit/${med._id}`)} title="Edit">Edit</Button>
                                        <Button variant="danger" onClick={() => handleDelete(med._id)} title="Delete">Delete</Button>
                                    </div>
                                ) : null
                            }))}
                        />
                    )}
                </Card>

                <Modal
                    isOpen={modalOpen}
                    onClose={() => setModalOpen(false)}
                    title="Confirm Delete"
                >
                    <p>Are you sure you want to delete this medicine? This action cannot be undone.</p>
                    <div className="flex gap-2 mt-4">
                        <Button variant="danger" onClick={confirmDelete}>Delete</Button>
                        <Button variant="default" onClick={() => setModalOpen(false)}>Cancel</Button>
                    </div>
                </Modal>
            </div>
        </div>
    );
};

export default ExpiredMedicinesPage;
