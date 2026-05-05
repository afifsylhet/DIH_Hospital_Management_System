import React, { useState, useEffect } from "react";
import Button from "../components/ui/Button";
import AlertMessage from "../components/ui/AlertMessage";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";

const OTPVerificationPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const email = location.state?.email || "";
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resendLoading, setResendLoading] = useState(false);
    const [timer, setTimer] = useState(60);
    const [alert, setAlert] = useState({ type: "", message: "" });

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer((t) => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    const handleVerify = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ type: "", message: "" });
        try {
            await axios.post(
                "/api/auth/verify-otp",
                { email, otp },
                { withCredentials: true }
            );
            setAlert({ type: "success", message: "OTP verified! You can now login." });
            setTimeout(() => navigate("/login"), 1200);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Invalid OTP." });
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setResendLoading(true);
        setAlert({ type: "", message: "" });
        try {
            await axios.post(
                "/api/auth/resend-otp",
                { email },
                { withCredentials: true }
            );
            setAlert({ type: "success", message: "OTP resent to your email." });
            setTimer(60);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Failed to resend OTP." });
        } finally {
            setResendLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-light px-2">
            <form onSubmit={handleVerify} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-navy mb-6 text-center">OTP Verification</h2>
                <AlertMessage type={alert.type} message={alert.message} />
                <div className="mb-4">
                    <label className="block text-sm font-medium text-navy mb-1">Enter 6-digit OTP</label>
                    <input
                        type="text"
                        name="otp"
                        value={otp}
                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        maxLength={6}
                        required
                        className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy text-lg tracking-widest text-center"
                        autoFocus
                    />
                </div>
                <Button type="submit" loading={loading} disabled={otp.length !== 6}>Verify OTP</Button>
                <div className="flex items-center justify-between mt-4">
                    <span className="text-sm text-gray-dark">Didn't get OTP?</span>
                    <Button
                        type="button"
                        loading={resendLoading}
                        disabled={timer > 0}
                        className="w-auto px-3 py-1 text-sm bg-navy hover:bg-gray-dark"
                        onClick={handleResend}
                    >
                        Resend OTP {timer > 0 && `(${timer}s)`}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default OTPVerificationPage;
