import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import Modal from "../components/ui/Modal";
import { useUser } from "../components/UserContext";

const initialState = {
    userId: "asdfsafs",
    userName: "Afif Ahmed",
    name: "",
    purchasePrice: "",
    salePrice: "",
    quantity: "",
    expiryDate: "",
    batchNo: "", // <-- add batchNo field
};

const MedicineForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const [form, setForm] = useState(initialState);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        if (isEdit) {
            setLoading(true);
            axios.get(`/api/medicines/${id}`)
                .then(res => setForm({
                    userId: res.data.userId || initialState.userId,
                    userName: res.data.userName || initialState.userName,
                    name: res.data.name || "",
                    purchasePrice: res.data.purchasePrice || "",
                    salePrice: res.data.salePrice || "",
                    quantity: res.data.quantity || "",
                    expiryDate: res.data.expiryDate ? res.data.expiryDate.slice(0, 10) : "",
                    batchNo: res.data.batchNo || "", // <-- set batchNo from response
                }))
                .catch(err => setError(err.response?.data?.message || "Failed to fetch medicine."))
                .finally(() => setLoading(false));
        } else if (user) {
            setForm(f => ({ ...f, userId: user._id, userName: user.name }));
        }
    }, [id, isEdit, user]);

    const handleChange = e => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
    };

    const validate = () => {
        if (!form.name.trim()) return "Name is required.";
        if (!form.purchasePrice || isNaN(form.purchasePrice)) return "Valid purchase price required.";
        if (!form.salePrice || isNaN(form.salePrice)) return "Valid sale price required.";
        if (!form.quantity || isNaN(form.quantity) || Number(form.quantity) < 0) return "Valid quantity required.";
        if (!form.expiryDate) return "Expiry date is required.";
        if (!form.batchNo.trim()) return "Batch No is required.";
        if (!form.userId) return "User ID is required.";
        if (!form.userName) return "User ID is required.";
        return "";
    };

    const handleSubmit = async e => {
        e.preventDefault();
        setError("");
        setSuccess("");
        const validationError = validate();
        if (validationError) {
            setError(validationError);
            return;
        }
        setLoading(true);
        try {
            // fixedQuantity is always set to the current quantity value
            // This is required by backend, but no separate input is shown to user
            const payload = {
                ...form,
                fixedQuantity: form.quantity, // auto-assign fixedQuantity
                userId: user?._id,
                userName: user?.name,
                batchNo: form.batchNo,
            };
            if (isEdit) {
                await axios.put(`/api/medicines/${id}`, payload);
                setSuccess("Medicine updated successfully.");
            } else {
                await axios.post("/api/medicines", payload);
                setSuccess("Medicine created successfully.");
                setForm(initialState);
            }
            setTimeout(() => navigate("/medicines"), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save medicine.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card>
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold text-navy">{isEdit ? "Edit Medicine" : "Add Medicine"}</h1>
                        <Button variant="default" onClick={() => setShowModal(true)}>Cancel</Button>
                    </div>
                    {user?.role === "admin" ? (
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <FormInput
                                label="Name"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                disabled={isEdit}
                            />
                            <FormInput
                                label="Purchase Price"
                                name="purchasePrice"
                                type="number"
                                value={form.purchasePrice}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                disabled={isEdit}
                            />
                            <FormInput
                                label="Sale Price"
                                name="salePrice"
                                type="number"
                                value={form.salePrice}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                disabled={isEdit}
                            />
                            <FormInput
                                label="Batch No"
                                name="batchNo"
                                value={form.batchNo}
                                onChange={handleChange}
                                required
                                disabled={isEdit}
                            />
                            <FormInput
                                label="Expiry Date"
                                name="expiryDate"
                                type="date"
                                value={form.expiryDate}
                                onChange={handleChange}
                                required
                                disabled={isEdit}
                            />
                            <FormInput
                                label="Current Quantity"
                                name="quantity"
                                type="number"
                                value={form.quantity}
                                onChange={handleChange}
                                min="0"
                                required
                            />
                            {error && <div className="text-error text-sm">{error}</div>}
                            {success && <div className="text-green text-sm">{success}</div>}
                            <div className="flex gap-3 mt-4">
                                <Button type="submit" variant="primary" loading={loading}>
                                    {isEdit ? "Update" : "Create"}
                                </Button>
                                <Button type="button" variant="default" onClick={() => setShowModal(true)}>
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="text-error text-center py-8">Only admin users can add or edit medicines.</div>
                    )}
                </Card>
            </div>
            <Modal open={showModal} onClose={() => setShowModal(false)}>
                <div className="p-6">
                    <div className="text-lg font-semibold mb-4">Are you sure you want to cancel?</div>
                    <div className="flex gap-4 justify-end">
                        <Button variant="danger" onClick={() => navigate("/medicines")}>Yes, Cancel</Button>
                        <Button variant="default" onClick={() => setShowModal(false)}>No, Stay</Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default MedicineForm;
