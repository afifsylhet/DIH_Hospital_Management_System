import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { MdWarning } from "react-icons/md";
import { FaCapsules, FaDollarSign, FaSortNumericUp, FaCalendarAlt, FaBoxOpen } from "react-icons/fa";
import { useUser } from "../components/UserContext";
import { formatDate, formatDateTime } from '../utils/dateUtils';

const MedicineDetailPage = () => {
    const { id } = useParams();
    const [medicine, setMedicine] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        const fetchMedicine = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/medicines/${id}`);
                setMedicine(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch medicine.");
            } finally {
                setLoading(false);
            }
        };
        fetchMedicine();
    }, [id]);

    if (loading) return <div className="text-center py-10 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-10">{error}</div>;
    if (!medicine) return null;

    const isExpired = new Date(medicine.expiryDate) < new Date();

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card className="p-0">
                    <div className="flex justify-between items-center border-b border-gray px-6 py-4 bg-gradient-to-r from-lightblue to-navy rounded-t-2xl">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FaCapsules className="text-2xl" /> Medicine Details</h1>
                        <div className="flex gap-2">
                            <Button variant="default" onClick={() => navigate(-1)} className="bg-white text-navy border-navy">Back</Button>
                            {user?.role === "admin" && (
                                <>
                                    <Button variant="primary" onClick={() => navigate(`/medicines/${id}/edit`)} className="bg-lightblue text-white">Edit</Button>
                                    <Button variant="danger" onClick={() => {/* add delete logic if needed */ }} className="bg-error text-white">Delete</Button>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="px-6 py-6 grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3">
                            <FaCapsules className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Name:</span>
                            <span className="text-gray-dark">{medicine.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaDollarSign className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Purchase Price:</span>
                            <span className="text-gray-dark">৳{typeof medicine.purchasePrice === "number" ? medicine.purchasePrice.toFixed(2) : parseFloat(medicine.purchasePrice || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaDollarSign className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Sale Price:</span>
                            <span className="text-gray-dark">৳{typeof medicine.salePrice === "number" ? medicine.salePrice.toFixed(2) : parseFloat(medicine.salePrice || 0).toFixed(2)}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaSortNumericUp className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Quantity:</span>
                            <span className="text-gray-dark">{medicine.quantity}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaSortNumericUp className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Fixed Quantity:</span>
                            <span className="text-gray-dark">{medicine.fixedQuantity}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaCalendarAlt className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Expiry Date:</span>
                            <span className={isExpired ? "text-error font-semibold flex items-center gap-1" : "text-gray-dark flex items-center gap-1"}>
                                {isExpired && <MdWarning className="text-warning" title="Expired" />} {formatDate(medicine.expiryDate)}
                            </span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaBoxOpen className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Batch No:</span>
                            <span className="text-gray-dark">{medicine.batchNo}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="font-semibold text-navy">User Name:</span>
                            <span className="text-gray-dark">{medicine.userName}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="font-semibold text-navy">Created At:</span>
                            <span className="text-gray-dark">{medicine.createdAt ? formatDateTime(medicine.createdAt) : "-"}</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default MedicineDetailPage;
