import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Navigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import FormSelect from "../components/ui/FormSelect";
import FormTextarea from "../components/ui/FormTextarea";
import { useUser } from "../components/UserContext";


const categories = [
    "Doctor Consultation Fee",
    "Admission Fee",
    "Diagnostic Test Fee",
    "Medicine Cost",
    "Cavin/Bed Charge",
    "OT Charge",
    "Discharge Fee",
    "Service Charge",
    "C - Section Package",
    "Normal Delivery Package",
    "Others Fee/Charge"
];

const IncomeForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const [form, setForm] = useState({
        category: "",
        itemName: "",
        price: "",
        userName: "",
        createdAt: new Date().toISOString(),
        date: new Date().toISOString().slice(0, 10),
        remarks: "",
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        if (isEdit) {
            const fetchIncome = async () => {
                try {
                    const res = await axios.get(`/api/incomes/${id}`);
                    setForm({
                        ...res.data,
                        date: res.data.date ? res.data.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
                        createdAt: res.data.createdAt || res.data.date || new Date().toISOString(),
                        price: res.data.price || res.data.amount || "",
                        itemName: res.data.itemName || ""
                    });
                } catch { }
            };
            fetchIncome();
        } else if (user) {
            setForm(f => ({ ...f, userId: user._id, userName: user.name, createdAt: new Date().toISOString() }));
        }
    }, [user, isEdit, id]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        if (!user || !user._id || !user.name) {
            setError("User not loaded. Please log in again.");
            setLoading(false);
            return;
        }
        if (form.category === "Others Fee/Charge" && !form.remarks) {
            setError("Remarks are required for 'Others Fee/Charge'.");
            setLoading(false);
            return;
        }
        try {
            const payload = {
                ...form,
                userId: user?._id,
                userName: user?.name,
                price: Number(form.price),
                createdAt: form.createdAt || new Date().toISOString(),
            };
            // Remove _id from payload for update
            if (isEdit && payload._id) {
                delete payload._id;
            }
            if (isEdit) {
                await axios.put(`/api/incomes/${id}`, payload);
                setSuccess("Income updated successfully.");
            } else {
                await axios.post("/api/incomes", payload);
                setSuccess("Income created successfully.");
                setForm({ category: "", itemName: "", price: "", userName: user?.name || "", createdAt: new Date().toISOString(), date: new Date().toISOString().slice(0, 10), remarks: "" });
            }
            setTimeout(() => navigate("/incomes"), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save income.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-3xl mx-auto">
                <Card>
                    <h1 className="text-2xl font-bold text-navy mb-6">{isEdit ? "Edit Income" : "Create Income"}</h1>
                    {error && <div className="text-error mb-4">{error}</div>}
                    {success && <div className="text-green mb-4">{success}</div>}
                    <form onSubmit={handleSubmit}>
                        <FormSelect label="Category" name="category" value={form.category} onChange={handleChange} required>
                            <option value="">Select</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </FormSelect>
                        <FormInput label="Item Name" name="itemName" value={form.itemName} onChange={handleChange} required />
                        <FormInput label="Price" name="price" type="number" min="0" value={form.price} onChange={handleChange} required />
                        <FormInput label="User Name" name="userName" value={form.userName} onChange={handleChange} required />
                        <FormInput label="Created At" name="createdAt" type="datetime-local" value={form.createdAt.slice(0, 16)} onChange={handleChange} required />
                        <FormInput label="Date" name="date" type="date" value={form.date} onChange={handleChange} required />
                        <FormTextarea label="Remarks" name="remarks" value={form.remarks} onChange={handleChange} required={form.category === "Others Fee/Charge"} />
                        <div className="flex justify-end gap-3 mt-6">
                            <Button type="button" variant="default" onClick={() => navigate(-1)}>Cancel</Button>
                            <Button type="submit" variant="primary" loading={loading}>{isEdit ? "Update" : "Create"} Income</Button>
                        </div>
                    </form>
                </Card>
            </div>
        </div>
    );
};

export default IncomeForm;
