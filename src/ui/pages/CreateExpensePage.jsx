import React, { useState, useEffect } from "react";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { useNavigate } from "react-router-dom";
import { useUser } from "../components/UserContext";
import { numberToWords, generateVoucherNo } from "../utils/numberUtils";
import { FaReceipt, FaUser, FaPhone, FaMapMarkerAlt, FaMoneyBillWave, FaClipboardList, FaCalendarAlt, FaStickyNote, FaHashtag, FaBuilding } from "react-icons/fa";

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

const CreateExpensePage = () => {
    const [form, setForm] = useState({
        userId: "",
        userName: "",
        category: "",
        amount: "",
        amountInWords: "",
        paidTo: "",
        phoneNumber: "",
        address: "",
        voucherNo: "",
        details: "",
        remarks: "",
        date: new Date().toISOString().slice(0, 10),
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [toast, setToast] = useState({ type: "", message: "" });
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        if (user) {
            setForm(f => ({
                ...f,
                userId: user._id,
                userName: user.name,
                voucherNo: generateVoucherNo()
            }));
        }
    }, [user]);

    const handleChange = (e) => {
        let updatedForm = { ...form, [e.target.name]: e.target.value };

        // Auto-generate amount in words when amount changes
        if (e.target.name === "amount" && e.target.value) {
            const amount = parseFloat(e.target.value);
            if (!isNaN(amount)) {
                updatedForm.amountInWords = numberToWords(Math.floor(amount)) + " Taka Only";
            }
        }

        setForm(updatedForm);
    };

    const validate = () => {
        if (!form.userId.trim()) return "User ID is required.";
        if (!form.userName.trim()) return "User Name is required.";
        if (!form.category) return "Category is required.";
        if (!form.amount || isNaN(form.amount)) return "Valid amount required.";
        if (!form.paidTo.trim()) return "Paid To is required.";
        if (!form.phoneNumber.trim()) return "Phone Number is required.";
        if (!form.address.trim()) return "Address is required.";
        if (!form.voucherNo.trim()) return "Voucher No is required.";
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
            const response = await axios.post("/api/expenses", {
                ...form,
                userId: user?._id,
                userName: user?.name,
            });
            setSuccess("Debit voucher created successfully.");
            setToast({ type: "success", message: "Debit voucher created." });
            setTimeout(() => navigate(`/debit-voucher-print/${response.data._id}`), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create debit voucher.");
            setToast({ type: "error", message: err.response?.data?.message || "Failed to create debit voucher." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Header Section */}
                <div className="text-center mb-8">
                    <div className="flex justify-center items-center gap-3 mb-4">
                        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-full text-white shadow-lg">
                            <FaReceipt className="text-2xl" />
                        </div>
                        <h1 className="text-3xl font-bold text-gray-800">Create Debit Voucher</h1>
                    </div>
                    <p className="text-gray-600 max-w-2xl mx-auto">
                        Create a professional debit voucher for recording expenses and payments.
                        All fields marked with * are required.
                    </p>
                </div>

                {/* Alert Messages */}
                {error && (
                    <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg shadow-sm">
                        <div className="flex items-center">
                            <div className="text-red-500 text-lg mr-2">⚠️</div>
                            <p className="text-red-700 font-medium">{error}</p>
                        </div>
                    </div>
                )}
                {success && (
                    <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-r-lg shadow-sm">
                        <div className="flex items-center">
                            <div className="text-green-500 text-lg mr-2">✅</div>
                            <p className="text-green-700 font-medium">{success}</p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-8">
                    {/* Voucher Information Section */}
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <div className="border-b border-gray-200 pb-4 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <FaHashtag className="text-blue-600" />
                                Voucher Information
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">Basic voucher details and identification</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaReceipt className="text-blue-600" />
                                    Voucher No *
                                </label>
                                <input
                                    name="voucherNo"
                                    value={form.voucherNo}
                                    onChange={handleChange}
                                    required
                                    readOnly
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 font-mono"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaCalendarAlt className="text-blue-600" />
                                    Date *
                                </label>
                                <input
                                    name="date"
                                    type="date"
                                    value={form.date}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Payee Information Section */}
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <div className="border-b border-gray-200 pb-4 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <FaUser className="text-green-600" />
                                Payee Information
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">Details of the person or organization receiving payment</p>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaBuilding className="text-green-600" />
                                    Paid To *
                                </label>
                                <input
                                    name="paidTo"
                                    value={form.paidTo}
                                    onChange={handleChange}
                                    required
                                    placeholder="Name of person/company"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaPhone className="text-green-600" />
                                    Phone Number *
                                </label>
                                <input
                                    name="phoneNumber"
                                    value={form.phoneNumber}
                                    onChange={handleChange}
                                    required
                                    placeholder="+880 XXXX XXXXXX"
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                                />
                            </div>
                        </div>

                        <div className="mt-6 space-y-2">
                            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                <FaMapMarkerAlt className="text-green-600" />
                                Address *
                            </label>
                            <textarea
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 resize-none"
                                rows={3}
                                required
                                placeholder="Complete address with postal code"
                            />
                        </div>
                    </Card>

                    {/* Payment Details Section */}
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <div className="border-b border-gray-200 pb-4 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <FaMoneyBillWave className="text-purple-600" />
                                Payment Details
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">Amount and category information</p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaClipboardList className="text-purple-600" />
                                    Category *
                                </label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
                                >
                                    <option value="">Select expense category</option>
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                        <FaMoneyBillWave className="text-purple-600" />
                                        Amount (৳) *
                                    </label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 font-bold">৳</span>
                                        <input
                                            name="amount"
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            value={form.amount}
                                            onChange={handleChange}
                                            required
                                            placeholder="0.00"
                                            className="w-full pl-8 pr-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 placeholder-gray-400"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                        <FaStickyNote className="text-purple-600" />
                                        Amount in Words
                                    </label>
                                    <input
                                        name="amountInWords"
                                        value={form.amountInWords}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 transition-all duration-200 font-medium"
                                        readOnly
                                        placeholder="Auto-generated from amount"
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>

                    {/* Description Section */}
                    <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                        <div className="border-b border-gray-200 pb-4 mb-6">
                            <h2 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                                <FaClipboardList className="text-orange-600" />
                                Description & Notes
                            </h2>
                            <p className="text-gray-600 text-sm mt-1">Additional information and remarks</p>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaClipboardList className="text-orange-600" />
                                    Purpose/Details *
                                </label>
                                <textarea
                                    name="details"
                                    value={form.details}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 resize-none"
                                    rows={4}
                                    required
                                    placeholder="Describe the purpose of this payment or expense details..."
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
                                    <FaStickyNote className="text-orange-600" />
                                    Remarks
                                </label>
                                <textarea
                                    name="remarks"
                                    value={form.remarks}
                                    onChange={handleChange}
                                    className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-700 focus:ring-2 focus:ring-orange-500 focus:border-transparent transition-all duration-200 placeholder-gray-400 resize-none"
                                    rows={3}
                                    placeholder="Additional notes or comments (optional)"
                                />
                            </div>
                        </div>
                    </Card>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6">
                        <Button
                            type="button"
                            variant="default"
                            onClick={() => navigate(-1)}
                            className="px-8 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 border border-gray-300 transition-all duration-200"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            loading={loading}
                            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
                        >
                            {loading ? "Creating..." : "Create Debit Voucher"}
                        </Button>
                    </div>
                </form>
            </div>

            <Toast
                type={toast.type}
                message={toast.message}
                onClose={() => setToast({ type: "", message: "" })}
            />
        </div>
    );
};

export default CreateExpensePage;
