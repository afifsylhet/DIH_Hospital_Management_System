import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";

const LabTestSelect = ({ value, onChange }) => {
    const [labTests, setLabTests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchLabTests = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/labtests");
                setLabTests(res.data);
            } catch (err) {
                setError("Failed to load lab tests");
            } finally {
                setLoading(false);
            }
        };
        fetchLabTests();
    }, []);

    if (loading) return <span className="text-gray-dark">Loading...</span>;
    if (error) return <span className="text-error">{error}</span>;

    return (
        <div className="flex items-center h-full">
            <select
                className="min-w-[120px] h-[40px] border border-gray rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary bg-white text-navy"
                value={value || ""}
                onChange={e => onChange(e.target.value)}
                required
            >
                <option value="">Select Test</option>
                {labTests.map(test => (
                    <option key={test._id} value={test._id} data-price={test.testPrice}>
                        {test.testName} (৳{Number(test.testPrice).toFixed(2)})
                    </option>
                ))}
            </select>
        </div>
    );
};

export default LabTestSelect;
