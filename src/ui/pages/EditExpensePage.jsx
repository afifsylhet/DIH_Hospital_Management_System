import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { useParams, useNavigate } from "react-router-dom";

const categories = [
    "Surgeon/Doctor Charge",
    "Anesthesia Doctor Charge",
    "Medicine Cost",
    "Medical Supply Cost",
    "Oxygen Cost",
    "Staff Salary",
    "Stationaries",
    "Repair and Maintenance",
    "Utilities",
    "Travel Costs",
    "Food and Refreshment",
    "Other Cost"
];

const EditExpensePage = () => {
    const { id } = useParams();
    const [form, setForm] = useState({
        category: "",
        amount: "",
        details: "",
        remarks: "",
        date: new Date().toISOString().slice(0, 10),
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [toast, setToast] = useState({ type: "", message: "" });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchExpense = async () => {
            try {
                const res = await axios.get(`/api/expenses/${id}`);
                setForm({ ...res.data, date: res.data.date.slice(0, 10) });
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch expense.");
            }
        };
        fetchExpense();
    }, [id]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const validate = () => {
        if (!form.category) return "Category is required.";
        if (!form.amount || isNaN(form.amount)) return "Valid amount required.";
        if (!form.date) return "Date is required.";
        return "";
    };

    const handleSubmit = async (e) => {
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
            // Remove createdAt and _id if present
            const payload = { ...form };
            if (payload.createdAt) delete payload.createdAt;
            if (payload._id) delete payload._id;
            await axios.put(`/api/expenses/${id}`, payload);
            setSuccess("Expense updated successfully.");
            setToast({ type: "success", message: "Expense updated." });
            setTimeout(() => navigate("/expenses"), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update expense.");
            setToast({ type: "error", message: err.response?.data?.message || "Failed to update expense." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card>
                    <h1 className="text-2xl font-bold text-navy mb-6">Edit Expense</h1>
                    {error && <div className="text-error mb-4">{error}</div>}
                    {success && <div className="text-green mb-4">{success}</div>}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* User ID and User Name fields removed; will be set from context and sent in PUT if needed */}
                        <div>
                            <label className="block text-sm font-medium text-navy mb-1">Category</label>
                            <select name="category" value={form.category} onChange={handleChange} required className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy transition">
                                <option value="">Select</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                        </div>
                        <FormInput label="Amount" name="amount" type="number" min="0" value={form.amount} onChange={handleChange} required />
                        <div>
                            <label className="block text-sm font-medium text-navy mb-1">Details</label>
                            <textarea name="details" value={form.details} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy transition" rows={3} />
                        </div>
                        <FormInput label="Remarks" name="remarks" value={form.remarks} onChange={handleChange} />
                        <FormInput label="Date" name="date" type="date" value={form.date} onChange={handleChange} required />
                        <div className="flex justify-end gap-3 mt-6">
                            <Button type="button" variant="default" onClick={() => navigate(-1)}>Cancel</Button>
                            <Button type="submit" variant="primary" loading={loading}>Update</Button>
                        </div>
                    </form>
                </Card>
            </div>
            <Toast type={toast.type} message={toast.message} onClose={() => setToast({ type: "", message: "" })} />
        </div>
    );
};

export default EditExpensePage;
