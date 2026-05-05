import React, { useState } from "react";
import { MdPerson, MdEmail, MdPhone, MdLock, MdWc } from "react-icons/md";
import InputField from "../components/ui/InputField";
import Button from "../components/ui/Button";
import AlertMessage from "../components/ui/AlertMessage";
import axios from "../axiosConfig";
import { useNavigate, Link } from "react-router-dom";

const genderOptions = ["Male", "Female", "Other"];

const RegistrationPage = () => {
    const [form, setForm] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        gender: "",
        password: "",
        role: "user",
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
                "/api/auth/register",
                form,
                { withCredentials: true }
            );
            setAlert({ type: "success", message: "Registration successful! Check your email for OTP." });
            setTimeout(() => navigate("/verify-otp", { state: { email: form.email } }), 1200);
        } catch (err) {
            setAlert({ type: "error", message: err.response?.data?.message || "Registration failed." });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-light px-2">
            <form onSubmit={handleSubmit} className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
                <h2 className="text-2xl font-bold text-navy mb-6 text-center">Register</h2>
                <AlertMessage type={alert.type} message={alert.message} />
                <InputField label="Name" name="name" icon={MdPerson} value={form.name} onChange={handleChange} required />
                <InputField label="Email" name="email" icon={MdEmail} value={form.email} onChange={handleChange} type="email" required />
                <InputField label="Phone Number" name="phoneNumber" icon={MdPhone} value={form.phoneNumber} onChange={handleChange} required />
                {/* Gender field styled like others, with icon */}
                <div className="mb-4">
                    <label className="block text-sm font-medium text-navy mb-1">Gender</label>
                    <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xl text-gray">
                            <MdWc />
                        </span>
                        <select
                            name="gender"
                            value={form.gender}
                            onChange={handleChange}
                            required
                            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy appearance-none"
                        >
                            <option value="" disabled>Select</option>
                            {genderOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                </div>
                <InputField label="Password" name="password" icon={MdLock} value={form.password} onChange={handleChange} type="password" required autoComplete="new-password" />
                <Button type="submit" loading={loading}>Register</Button>
                <div className="mt-4 text-center text-sm text-gray-dark">
                    Already have an account?
                    <Link to="/login" className="text-lightblue hover:underline">Login</Link>
                </div>
            </form>
        </div>
    );
};

export default RegistrationPage;
