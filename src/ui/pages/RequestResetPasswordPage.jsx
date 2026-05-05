import React, { useState } from "react";
import { MdEmail } from "react-icons/md";
import InputField from "../components/ui/InputField";
import Button from "../components/ui/Button";
import AlertMessage from "../components/ui/AlertMessage";
import axios from "../axiosConfig";
import { Link, useNavigate } from "react-router-dom";

const RequestResetPasswordPage = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ type: "", message: "" });
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ type: "", message: "" });
        try {
            await axios.post(
                "/api/auth/request-reset-password",
                { email },
                { withCredentials: true }
            );
            setAlert({ type: "success", message: "OTP sent to your email." });
            setTimeout(() => navigate("/reset-password", { state: { email } }), 1200);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Failed to send OTP." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-light px-2">
            <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-navy mb-6 text-center">Reset Password</h2>
                <AlertMessage type={alert.type} message={alert.message} />
                <InputField label="Email" name="email" icon={MdEmail} value={email} onChange={e => setEmail(e.target.value)} type="email" required />
                <Button type="submit" loading={loading}>Send OTP</Button>
                <div className="mt-4 text-center text-sm text-gray-dark">
                    Remembered? <Link to="/login" className="text-lightblue hover:underline">Login</Link>
                </div>
            </form>
        </div>
    );
};

export default RequestResetPasswordPage;
