import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const LabTestDetailPage = () => {
    const { id } = useParams();
    const [labtest, setLabtest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        const fetchLabTest = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/labtests/${id}`);
                setLabtest(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch lab test.");
            } finally {
                setLoading(false);
            }
        };
        fetchLabTest();
    }, [id]);

    if (loading) return <div className="py-12 text-center"><LoadingSpinner /></div>;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-lg mx-auto">
                <Card>
                    <h1 className="text-2xl font-bold text-navy mb-6">Lab Test Details</h1>
                    <div className="space-y-4">
                        <div>
                            <span className="font-semibold text-navy">Test Name:</span>
                            <span className="ml-2">{labtest.testName}</span>
                        </div>
                        <div>
                            <span className="font-semibold text-navy">Test Price:</span>
                            <span className="ml-2">৳{Number(labtest.testPrice).toFixed(2)}</span>
                        </div>
                    </div>
                    <div className="flex gap-3 mt-8">
                        {user?.role === "admin" && (
                            <button
                                className="bg-green hover:bg-green-dark text-white px-4 py-2 rounded"
                                onClick={() => navigate(`/labtests/${labtest._id}/edit`)}
                            >
                                Edit
                            </button>
                        )}
                        <button
                            className="bg-gray hover:bg-gray-dark text-navy px-4 py-2 rounded"
                            onClick={() => navigate("/labtests")}
                        >
                            Back to List
                        </button>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default LabTestDetailPage;
