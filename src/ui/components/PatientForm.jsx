import React, { useState } from "react";
import { FaRegUser, FaPhoneAlt, FaEnvelope, FaTransgender, FaMapMarkerAlt, FaUserInjured, FaCalendarAlt, FaCalendarCheck } from "react-icons/fa";

const genderOptions = ["Male", "Female", "Other"];

const PatientForm = ({ initialData = {}, onSubmit, loading, error }) => {
    const [form, setForm] = useState({
        name: initialData.name || "",
        phone: initialData.phone || "",
        email: initialData.email || "",
        age: initialData.age || "",
        gender: initialData.gender || "",
        address: initialData.address || "",
        type: initialData.type || "",
        admissionDate: initialData.admissionDate || "",
        dischargeDate: initialData.dischargeDate || "",
    });
    const [validation, setValidation] = useState({});

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const validate = () => {
        const v = {};
        if (!form.name) v.name = "Name is required";
        if (!form.phone) v.phone = "Phone is required";
        if (!form.age) v.age = "Age is required";
        if (!form.gender) v.gender = "Gender is required";
        if (!form.type) v.type = "Type is required";
        // Admission date is now optional
        setValidation(v);
        return Object.keys(v).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        onSubmit(form);
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-md p-6 max-w-xl mx-auto">
            {error && <div className="text-error mb-4">{error}</div>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* User ID and User Name fields removed; will be set from context in parent */}
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaRegUser /> Name <span className="text-error">*</span></label>
                    <input name="name" value={form.name} onChange={handleChange} className={`w-full px-4 py-2 rounded-lg border ${validation.name ? 'border-error' : 'border-gray'} focus:border-lightblue bg-gray-light text-navy`} />
                    {validation.name && <div className="text-error text-xs mt-1">{validation.name}</div>}
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaPhoneAlt /> Phone <span className="text-error">*</span></label>
                    <input name="phone" value={form.phone} onChange={handleChange} className={`w-full px-4 py-2 rounded-lg border ${validation.phone ? 'border-error' : 'border-gray'} focus:border-lightblue bg-gray-light text-navy`} />
                    {validation.phone && <div className="text-error text-xs mt-1">{validation.phone}</div>}
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaEnvelope /> Email</label>
                    <input name="email" value={form.email} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy" />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaUserInjured /> Age <span className="text-error">*</span></label>
                    <input name="age" value={form.age} onChange={handleChange} className={`w-full px-4 py-2 rounded-lg border ${validation.age ? 'border-error' : 'border-gray'} focus:border-lightblue bg-gray-light text-navy`} />
                    {validation.age && <div className="text-error text-xs mt-1">{validation.age}</div>}
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaTransgender /> Gender <span className="text-error">*</span></label>
                    <select name="gender" value={form.gender} onChange={handleChange} className={`w-full px-4 py-2 rounded-lg border ${validation.gender ? 'border-error' : 'border-gray'} focus:border-lightblue bg-gray-light text-navy`}>
                        <option value="">Select</option>
                        {genderOptions.map((g) => <option key={g} value={g}>{g}</option>)}
                    </select>
                    {validation.gender && <div className="text-error text-xs mt-1">{validation.gender}</div>}
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaMapMarkerAlt /> Address</label>
                    <input name="address" value={form.address} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy" />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaUserInjured /> Type <span className="text-error">*</span></label>
                    <select name="type" value={form.type} onChange={handleChange} className={`w-full px-4 py-2 rounded-lg border ${validation.type ? 'border-error' : 'border-gray'} focus:border-lightblue bg-gray-light text-navy`}>
                        <option value="">Select</option>
                        <option value="Indoor">Indoor</option>
                        <option value="Outdoor">Outdoor</option>
                        <option value="Other">Other</option>
                    </select>
                    {validation.type && <div className="text-error text-xs mt-1">{validation.type}</div>}
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaCalendarAlt /> Admission Date</label>
                    <input type="date" name="admissionDate" value={form.admissionDate} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy" />
                </div>
                <div>
                    <label className="text-sm font-medium text-navy mb-1 flex items-center gap-2"><FaCalendarCheck /> Discharge Date</label>
                    <input type="date" name="dischargeDate" value={form.dischargeDate || ""} onChange={handleChange} className="w-full px-4 py-2 rounded-lg border border-gray focus:border-lightblue bg-gray-light text-navy" />
                </div>
            </div>
            <button type="submit" disabled={loading} className="mt-6 w-full bg-lightblue hover:bg-lightblue-dark text-white font-semibold py-2 px-4 rounded-lg transition disabled:opacity-60">
                {loading ? "Saving..." : "Submit"}
            </button>
        </form>
    );
};

export default PatientForm;
