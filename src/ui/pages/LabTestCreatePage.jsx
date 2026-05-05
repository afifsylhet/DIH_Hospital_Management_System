import React, { useState } from "react";
import { useUser } from "../components/UserContext";
import { useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import LabTestForm from "../components/LabTestForm";

const LabTestCreatePage = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    const handleSubmit = async (data) => {
        setLoading(true);
        setError("");
        try {
            await axios.post("/api/labtests", data);
            setSuccess("Lab test created successfully.");
            setTimeout(() => navigate("/labtests"), 1200);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create lab test.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-lg mx-auto">
                <Card>
                    {user?.role === "admin" ? (
                        <LabTestForm onSubmit={handleSubmit} loading={loading} error={error} />
                    ) : (
                        <div className="text-error text-center py-8">Only admin users can create lab tests.</div>
                    )}
                    {success && <div className="bg-green text-white px-4 py-2 rounded mt-4 text-center">{success}</div>}
                </Card>
            </div>
        </div>
    );
};

export default LabTestCreatePage;
