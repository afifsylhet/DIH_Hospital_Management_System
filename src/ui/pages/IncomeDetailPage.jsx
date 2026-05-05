import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { FaUser, FaTags, FaMoneyBill, FaCalendarAlt, FaStickyNote, FaClock, FaBoxOpen } from "react-icons/fa";
import { formatDateTime } from "../utils/dateUtils";

const IncomeDetailPage = () => {
    const { id } = useParams();
    const [income, setIncome] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchIncome = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/incomes/${id}`);
                setIncome(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch income.");
            } finally {
                setLoading(false);
            }
        };
        fetchIncome();
    }, [id]);

    if (loading) return <div className="text-center py-10 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-10">{error}</div>;
    if (!income) return null;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card className="p-0">
                    <div className="flex justify-between items-center border-b border-gray px-6 py-4 bg-gradient-to-r from-lightblue to-navy rounded-t-2xl">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FaMoneyBill className="text-2xl" /> Income Details</h1>
                        <Button variant="default" onClick={() => navigate(-1)} className="bg-white text-navy border-navy">Back</Button>
                    </div>
                    <div className="px-6 py-6 grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3">
                            <FaTags className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Category:</span>
                            <span className="text-gray-dark">{income.category}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaBoxOpen className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Item Name:</span>
                            <span className="text-gray-dark">{income.itemName || '-'}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaMoneyBill className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Price:</span>
                            <span className="text-gray-dark">৳{income.price ? Number(income.price).toFixed(2) : (income.amount ? Number(income.amount).toFixed(2) : "0.00")}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUser className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">User Name:</span>
                            <span className="text-gray-dark">{income.userName || '-'}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaClock className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Created At:</span>
                            <span className="text-gray-dark">{income.createdAt ? formatDateTime(new Date(income.createdAt)) : (income.date ? formatDateTime(new Date(income.date)) : '-')}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaStickyNote className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Remarks:</span>
                            <span className="text-gray-dark">{income.remarks || <span className="italic text-gray">None</span>}</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default IncomeDetailPage;
