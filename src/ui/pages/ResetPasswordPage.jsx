import React, { useState } from "react";
import { MdEmail, MdOutlinePassword } from "react-icons/md";
import InputField from "../components/ui/InputField";
import Button from "../components/ui/Button";
import AlertMessage from "../components/ui/AlertMessage";
import axios from "../axiosConfig";
import { useNavigate, useLocation, Link } from "react-router-dom";

const ResetPasswordPage = () => {
    const location = useLocation();
    const [form, setForm] = useState({
        email: location.state?.email || "",
        otp: "",
        newPassword: "",
    });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ type: "", message: "" });
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ type: "", message: "" });
        try {
            await axios.post(
                "/api/auth/reset-password",
                {
                    email: form.email,
                    otp: form.otp,
                    newPassword: form.newPassword,
                },
                { withCredentials: true }
            );
            setAlert({ type: "success", message: "Password reset successful!" });
            setTimeout(() => navigate("/login"), 1200);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Failed to reset password." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-light px-2">
            <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-navy mb-6 text-center">Set New Password</h2>
                <AlertMessage type={alert.type} message={alert.message} />
                <InputField label="Email" name="email" icon={MdEmail} value={form.email} onChange={handleChange} type="email" required />
                <InputField label="OTP" name="otp" value={form.otp} onChange={handleChange} required maxLength={6} placeholder="Enter OTP" />
                <InputField label="New Password" name="newPassword" icon={MdOutlinePassword} value={form.newPassword} onChange={handleChange} type="password" required autoComplete="new-password" />
                <Button type="submit" loading={loading}>Reset Password</Button>
                <div className="mt-4 text-center text-sm text-gray-dark">
                    Back to <Link to="/login" className="text-lightblue hover:underline">Login</Link>
                </div>
            </form>
        </div>
    );
};

export default ResetPasswordPage;
