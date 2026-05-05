import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import Button from "../components/Button";
import { downloadPatientsCSV } from "./downloadPatientsCSV";

const PatientsPage = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [success, setSuccess] = useState("");
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();
    const location = useLocation();

    useEffect(() => {
        if (location.state?.success) {
            setSuccess(location.state.success);
            window.history.replaceState({}, document.title);
        }
    }, [location.state]);

    useEffect(() => {
        const fetchPatients = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/patients");
                setPatients(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch patients.");
            } finally {
                setLoading(false);
            }
        };
        fetchPatients();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this patient?")) return;
        setDeleteId(id);
        try {
            await axios.delete(`/api/patients/${id}`);
            setPatients((prev) => prev.filter((p) => p._id !== id));
            setSuccess("Patient deleted successfully!");
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
        } finally {
            setDeleteId(null);
        }
    };

    // Live search filter
    const filteredPatients = patients.filter(p => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
            p.name?.toLowerCase().includes(q) ||
            p.phone?.toLowerCase().includes(q) ||
            p.gender?.toLowerCase().includes(q) ||
            p.type?.toLowerCase().includes(q) ||
            p.address?.toLowerCase().includes(q)
        );
    });

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-2">
                    <h1 className="text-2xl font-bold text-navy">Patients</h1>
                    <input
                        type="text"
                        className="px-3 py-2 rounded border border-gray bg-gray-light text-navy w-full sm:w-64"
                        placeholder="Search patients..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <div className="flex gap-2">
                        <Button variant="primary" className="flex items-center gap-2" onClick={() => navigate("/patients/create")}>Add Patient</Button>
                        {user?.role === "admin" && (
                            <Button
                                variant="success"
                                className="flex items-center gap-2"
                                onClick={() => downloadPatientsCSV(filteredPatients)}
                                title="Download CSV"
                            >
                                Download CSV
                            </Button>
                        )}
                    </div>
                </div>
                {success && <div className="bg-green text-white px-4 py-2 rounded mb-4">{success}</div>}
                {error && <div className="text-error mb-4">{error}</div>}
                <div className="overflow-x-auto">
                    <table className="min-w-full bg-white rounded-2xl shadow-md">
                        <thead>
                            <tr className="bg-gray-light text-navy">
                                <th className="py-3 px-4 text-left">Name</th>
                                <th className="py-3 px-4 text-left">Age</th>
                                <th className="py-3 px-4 text-left">Gender</th>
                                <th className="py-3 px-4 text-left">Phone</th>
                                <th className="py-3 px-4 text-left">Type</th>
                                <th className="py-3 px-4 text-left">Admission Date</th>
                                <th className="py-3 px-4 text-left">Discharge Date</th>
                                <th className="py-3 px-4 text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={8} className="text-center py-8 text-gray-dark">Loading...</td></tr>
                            ) : filteredPatients.length === 0 ? (
                                <tr><td colSpan={8} className="text-center py-8 text-gray-dark">No patients found.</td></tr>
                            ) : filteredPatients.map((p) => (
                                <tr key={p._id} className="border-b border-gray last:border-0 hover:bg-gray-light transition">
                                    <td className="py-3 px-4">{p.name}</td>
                                    <td className="py-3 px-4">{p.age}</td>
                                    <td className="py-3 px-4">{p.gender}</td>
                                    <td className="py-3 px-4">{p.phone}</td>
                                    <td className="py-3 px-4">{p.type}</td>
                                    <td className="py-3 px-4">{p.admissionDate ? p.admissionDate.slice(0, 10) : ""}</td>
                                    <td className="py-3 px-4">{p.dischargeDate ? p.dischargeDate.slice(0, 10) : ""}</td>
                                    <td className="py-3 px-4 flex gap-2 justify-center">
                                        <Button
                                            variant="primary"
                                            className="px-2 py-1"
                                            onClick={() => navigate(`/patients/${p._id}`)}
                                            title="View"
                                        >
                                            <FaEye />
                                        </Button>
                                        <Button
                                            variant="success"
                                            className="px-2 py-1"
                                            onClick={() => navigate(`/patients/${p._id}/edit`)}
                                            title="Edit"
                                        >
                                            <FaEdit />
                                        </Button>
                                        {user?.role === "admin" && (
                                            <Button
                                                variant="danger"
                                                className="px-2 py-1"
                                                onClick={() => handleDelete(p._id)}
                                                disabled={deleteId === p._id}
                                                title="Delete"
                                            >
                                                {deleteId === p._id ? <span className="animate-spin"><FaTrash /></span> : <FaTrash />}
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default PatientsPage;


