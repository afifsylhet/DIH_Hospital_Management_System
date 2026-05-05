import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import { useNavigate } from "react-router-dom";
import PatientForm from "../components/PatientForm";
import { useUser } from "../components/UserContext";

const CreatePatientPage = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    const handleSubmit = async (data) => {
        setLoading(true);
        setError("");
        try {
            // Remove dischargeDate and admissionDate if empty or not set
            const payload = { ...data, userId: user?._id, userName: user?.name };
            if (!payload.dischargeDate) {
                delete payload.dischargeDate;
            }
            if (!payload.admissionDate) {
                delete payload.admissionDate;
            }
            await axios.post("/api/patients", payload);
            navigate("/patients", { state: { success: "Patient created successfully!" } });
        } catch (err) {
            setError(err.response?.data?.message || "Failed to create patient.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <h1 className="text-2xl font-bold text-navy mb-6 text-center">Create Patient</h1>
            <PatientForm onSubmit={handleSubmit} loading={loading} error={error} />
        </div>
    );
};

export default CreatePatientPage;
