import React from "react";
import { useUser } from "./UserContext";
import PatientForm from "./PatientForm";

const UpdatePatientForm = ({ initialData, onSubmit, loading, error }) => {
    const { user } = useUser();
    const handleSubmit = (data) => {
        // Pass userId and userName, but do not render in UI
        const payload = { ...data, userId: user?._id, userName: user?.name };
        if (!payload.dischargeDate) {
            delete payload.dischargeDate;
        }
        if (!payload.admissionDate) {
            delete payload.admissionDate;
        }
        onSubmit(payload);
    };
    return (
        <PatientForm
            initialData={initialData}
            onSubmit={handleSubmit}
            loading={loading}
            error={error}
        />
    );
};

export default UpdatePatientForm;
