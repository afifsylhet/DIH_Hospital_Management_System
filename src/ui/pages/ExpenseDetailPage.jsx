import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { FaUser, FaTags, FaMoneyBill, FaCalendarAlt, FaStickyNote, FaClock, FaCommentDots, FaPrint, FaReceipt, FaPhone, FaMapMarkerAlt } from "react-icons/fa";
import { formatDate, formatDateTime } from '../utils/dateUtils';

const ExpenseDetailPage = () => {
    const { id } = useParams();
    const [expense, setExpense] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchExpense = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/expenses/${id}`);
                setExpense(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch expense.");
            } finally {
                setLoading(false);
            }
        };
        fetchExpense();
    }, [id]);

    const handlePrintVoucher = () => {
        navigate(`/debit-voucher-print/${id}`);
    };

    if (loading) return <div className="text-center py-10 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-10">{error}</div>;
    if (!expense) return null;


    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card className="p-0">
                    <div className="flex justify-between items-center border-b border-gray px-6 py-4 bg-gradient-to-r from-lightblue to-navy rounded-t-2xl">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FaReceipt className="text-2xl" /> Debit Voucher Details</h1>
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                onClick={handlePrintVoucher}
                                className="text-navy border-navy hover:bg-gray-50 flex items-center gap-2"
                            >
                                <FaPrint /> Print
                            </Button>
                            <Button variant="default" onClick={() => navigate(-1)} className="bg-white text-navy border-navy">Back</Button>
                        </div>
                    </div>
                    <div className="px-6 py-6 grid grid-cols-1 gap-4">

                        {/* Voucher Information */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center gap-3">
                                <FaReceipt className="text-lightblue text-lg" />
                                <span className="font-semibold text-navy">Voucher No:</span>
                                <span className="text-gray-dark">{expense.voucherNo || 'N/A'}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <FaCalendarAlt className="text-lightblue text-lg" />
                                <span className="font-semibold text-navy">Date:</span>
                                <span className="text-gray-dark">{formatDate(expense.date)}</span>
                            </div>
                        </div>

                        {/* Payee Information */}
                        <div className="p-4 bg-blue-50 rounded-lg">
                            <h3 className="font-bold text-navy mb-3 flex items-center gap-2">
                                <FaUser className="text-lightblue" /> Payee Information
                            </h3>
                            <div className="grid grid-cols-1 gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-navy min-w-[100px]">Paid To:</span>
                                    <span className="text-gray-dark">{expense.paidTo || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <FaPhone className="text-lightblue text-sm" />
                                    <span className="font-semibold text-navy min-w-[100px]">Phone:</span>
                                    <span className="text-gray-dark">{expense.phoneNumber || 'N/A'}</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaMapMarkerAlt className="text-lightblue text-sm mt-1" />
                                    <span className="font-semibold text-navy min-w-[100px]">Address:</span>
                                    <span className="text-gray-dark">{expense.address || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Amount Information */}
                        <div className="p-4 bg-green-50 rounded-lg">
                            <h3 className="font-bold text-navy mb-3 flex items-center gap-2">
                                <FaMoneyBill className="text-lightblue" /> Amount Details
                            </h3>
                            <div className="grid grid-cols-1 gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-navy min-w-[120px]">Amount:</span>
                                    <span className="text-gray-dark font-bold text-lg">৳{typeof expense.amount === "number" ? expense.amount.toFixed(2) : Number(expense.amount || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="font-semibold text-navy min-w-[120px]">In Words:</span>
                                    <span className="text-gray-dark capitalize">{expense.amountInWords || 'N/A'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Transaction Details */}
                        <div className="p-4 bg-yellow-50 rounded-lg">
                            <h3 className="font-bold text-navy mb-3 flex items-center gap-2">
                                <FaTags className="text-lightblue" /> Transaction Details
                            </h3>
                            <div className="grid grid-cols-1 gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-navy min-w-[100px]">Category:</span>
                                    <span className="text-gray-dark">{expense.category}</span>
                                </div>
                                <div className="flex items-start gap-3">
                                    <FaStickyNote className="text-lightblue text-sm mt-1" />
                                    <span className="font-semibold text-navy min-w-[100px]">Purpose:</span>
                                    <span className="text-gray-dark">{expense.details || <span className="italic text-gray">None</span>}</span>
                                </div>
                                {expense.remarks && (
                                    <div className="flex items-start gap-3">
                                        <FaCommentDots className="text-lightblue text-sm mt-1" />
                                        <span className="font-semibold text-navy min-w-[100px]">Remarks:</span>
                                        <span className="text-gray-dark">{expense.remarks}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* System Information */}
                        <div className="p-4 bg-gray-50 rounded-lg">
                            <h3 className="font-bold text-navy mb-3 flex items-center gap-2">
                                <FaClock className="text-lightblue" /> System Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-navy">Created By:</span>
                                    <span className="text-gray-dark">{expense.userName}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-semibold text-navy">Created At:</span>
                                    <span className="text-gray-dark">{expense.createdAt ? formatDateTime(expense.createdAt) : <span className="italic text-gray">N/A</span>}</span>
                                </div>
                            </div>
                        </div>

                    </div>
                </Card>
            </div>
        </div>
    );
};

export default ExpenseDetailPage;
