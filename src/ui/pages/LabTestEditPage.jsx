import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import LabTestForm from "../components/LabTestForm";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";

const LabTestEditPage = () => {
    const { id } = useParams();
    const [labtest, setLabtest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [formLoading, setFormLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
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

    const handleSubmit = async (data) => {
        setFormLoading(true);
        setError("");
        try {
            await axios.put(`/api/labtests/${id}`, data);
            setSuccess("Lab test updated successfully.");
            setTimeout(() => navigate("/labtests"), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to update lab test.");
        } finally {
            setFormLoading(false);
        }
    };

    if (loading) return <div className="py-12 text-center"><LoadingSpinner /></div>;
    if (error) return <ErrorMessage message={error} />;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-lg mx-auto">
                <Card>
                    <h1 className="text-2xl font-bold text-navy mb-6">Edit Lab Test</h1>
                    {user?.role === "admin" ? (
                        <LabTestForm initialData={labtest} onSubmit={handleSubmit} loading={formLoading} error={error} />
                    ) : (
                        <div className="text-error text-center py-8">Only admin users can edit lab tests.</div>
                    )}
                    {success && <div className="bg-green text-white px-4 py-2 rounded mt-4 text-center">{success}</div>}
                </Card>
            </div>
        </div>
    );
};

export default LabTestEditPage;
