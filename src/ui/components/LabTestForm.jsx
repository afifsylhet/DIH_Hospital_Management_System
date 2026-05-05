import React, { useState } from "react";
import ErrorMessage from "./ErrorMessage";
import LoadingSpinner from "./LoadingSpinner";
import { FaFlask, FaDollarSign } from "react-icons/fa";

const LabTestForm = ({ initialData = {}, onSubmit, loading, error }) => {
    const [form, setForm] = useState({
        testName: initialData.testName || "",
        testPrice: initialData.testPrice || "",
    });
    const [formError, setFormError] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
        setFormError("");
    };

    const validate = () => {
        if (!form.testName.trim()) return "Test name is required.";
        if (!form.testPrice || isNaN(form.testPrice) || Number(form.testPrice) <= 0)
            return "Test price must be a number greater than 0.";
        return "";
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const err = validate();
        if (err) {
            setFormError(err);
            return;
        }
        onSubmit({ ...form, testPrice: Number(form.testPrice) });
    };

    return (
        <form onSubmit={handleSubmit} className="max-w-lg mx-auto bg-gradient-to-br from-gray-100 to-gray-200 rounded-3xl shadow-xl p-10 space-y-10">
            <div className="flex items-center gap-4 mb-8">
                <div className="bg-lightblue text-white rounded-full p-3 shadow flex items-center justify-center">
                    <FaFlask className="text-3xl" />
                </div>
                <h2 className="text-2xl font-extrabold text-navy tracking-tight">Create Lab Test</h2>
            </div>
            {formError && <ErrorMessage message={formError} />}
            {error && <ErrorMessage message={error} />}
            <div className="flex flex-col gap-6">
                <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center pt-2">
                        <span className="w-4 h-4 bg-lightblue rounded-full border-2 border-navy"></span>
                        <span className="w-1 h-10 bg-gray-300"></span>
                    </div>
                    <div className="flex-1">
                        <label className="text-navy font-semibold mb-2 flex items-center gap-2 text-lg"><FaFlask className="text-lightblue" /> Test Name</label>
                        <input
                            type="text"
                            name="testName"
                            value={form.testName}
                            onChange={handleChange}
                            className="w-full border-2 border-lightblue rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-lightblue bg-white text-navy text-lg shadow-sm"
                            required
                        />
                    </div>
                </div>
                <div className="flex items-start gap-4">
                    <div className="flex flex-col items-center pt-2">
                        <span className="w-4 h-4 bg-lightblue rounded-full border-2 border-navy"></span>
                    </div>
                    <div className="flex-1">
                        <label className="text-navy font-semibold mb-2 flex items-center gap-2 text-lg"><FaDollarSign className="text-lightblue" /> Test Price</label>
                        <input
                            type="number"
                            name="testPrice"
                            value={form.testPrice}
                            onChange={handleChange}
                            className="w-full border-2 border-lightblue rounded-xl px-5 py-3 focus:outline-none focus:ring-2 focus:ring-lightblue bg-white text-navy text-lg shadow-sm"
                            min="1"
                            required
                        />
                    </div>
                </div>
            </div>
            <div className="flex justify-end mt-8">
                <button
                    type="submit"
                    className="bg-gradient-to-r from-lightblue to-navy hover:from-navy hover:to-lightblue text-white font-bold px-10 py-3 rounded-2xl transition shadow-lg text-lg"
                    disabled={loading}
                >
                    {loading ? <LoadingSpinner size="sm" /> : "Save Lab Test"}
                </button>
            </div>
        </form>
    );
};

export default LabTestForm;
