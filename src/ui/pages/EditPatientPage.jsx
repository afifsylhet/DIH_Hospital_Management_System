import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import { useParams, useNavigate } from "react-router-dom";
import UpdatePatientForm from "../components/UpdatePatientForm";

const EditPatientPage = () => {
    const { id } = useParams();
    const [initialData, setInitialData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPatient = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/patients/${id}`);
                // Patch admissionDate to yyyy-MM-dd if present
                const patched = { ...res.data };
                if (patched.admissionDate && patched.admissionDate.length > 10) {
                    patched.admissionDate = patched.admissionDate.slice(0, 10);
                }
                setInitialData(patched);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch patient.");
            } finally {
                setLoading(false);
            }
        };
        fetchPatient();
    }, [id]);

    const handleSubmit = async (data) => {
        setSubmitting(true);
        setSubmitError("");
        try {
            // Pass userId and userName as required by backend
            await axios.put(`/api/patients/${id}`, data);
            navigate("/patients", { state: { success: "Patient updated successfully!" } });
        } catch (err) {
            setSubmitError(err.response?.data?.message || "Failed to update patient.");
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="text-center py-8 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-8">{error}</div>;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <h1 className="text-2xl font-bold text-navy mb-6 text-center">Edit Patient</h1>
            <UpdatePatientForm initialData={initialData} onSubmit={handleSubmit} loading={submitting} error={submitError} />
        </div>
    );
};

export default EditPatientPage;
