import React, { useState } from "react";
import { MdEmail, MdLock } from "react-icons/md";
import InputField from "../components/ui/InputField";
import Button from "../components/ui/Button";
import AlertMessage from "../components/ui/AlertMessage";
import axios from "../axiosConfig";
import { useNavigate, Link } from "react-router-dom";
import { useUser } from "../components/UserContext";

const LoginPage = () => {
    const [form, setForm] = useState({ email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [alert, setAlert] = useState({ type: "", message: "" });
    const navigate = useNavigate();
    const { login } = useUser();

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setAlert({ type: "", message: "" });
        try {
            const res = await axios.post(
                "/api/auth/login",
                form,
                { withCredentials: true }
            );
            if (res.data.token && res.data.user) {
                localStorage.setItem("token", res.data.token);
                login(res.data.user); // set user in context/localStorage
                setAlert({ type: "success", message: "Login successful!" });
                setTimeout(() => navigate("/"), 1000);
            } else {
                setAlert({ type: "error", message: "Invalid login response from server." });
            }
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Login failed." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-light px-2">
            <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-navy mb-6 text-center">Login</h2>
                <AlertMessage type={alert.type} message={alert.message} />
                <InputField label="Email" name="email" icon={MdEmail} value={form.email} onChange={handleChange} type="email" required />
                <InputField label="Password" name="password" icon={MdLock} value={form.password} onChange={handleChange} type="password" required autoComplete="current-password" />
                <Button type="submit" loading={loading}>Login</Button>
                <div className="mt-4 flex justify-between text-sm text-gray-dark">
                    <Link to="/request-reset-password" className="text-lightblue hover:underline">Forgot password?</Link>
                    <Link to="/register" className="text-lightblue hover:underline">Register</Link>
                </div>
            </form>
        </div>
    );
};

export default LoginPage;
