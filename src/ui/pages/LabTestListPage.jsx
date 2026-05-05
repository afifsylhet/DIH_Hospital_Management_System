import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import { useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import LoadingSpinner from "../components/LoadingSpinner";
import ErrorMessage from "../components/ErrorMessage";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";
import { FaFlask, FaDollarSign, FaTrash, FaEdit, FaEye } from "react-icons/fa";

const LabTestListPage = () => {
    const [labtests, setLabtests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    const fetchLabTests = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await axios.get("/api/labtests");
            setLabtests(res.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to fetch lab tests.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLabTests();
    }, []);

    const handleDelete = (id) => {
        setDeleteId(id);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`/api/labtests/${deleteId}`);
            setSuccess("Lab test deleted successfully.");
            setLabtests((prev) => prev.filter((t) => t._id !== deleteId));
            setModalOpen(false);
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
        } finally {
            setDeleteId(null);
            setTimeout(() => setSuccess(""), 1500);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-2xl mx-auto">
                <Card className="p-0">
                    <div className="flex justify-between items-center border-b border-gray px-6 py-4 bg-gradient-to-r from-lightblue to-navy rounded-t-2xl">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FaFlask className="text-2xl" /> Lab Tests</h1>
                        <Button variant="primary" onClick={() => navigate("/labtests/new")}>
                            + New Lab Test
                        </Button>
                    </div>
                    {loading ? (
                        <div className="text-center py-8"><LoadingSpinner /></div>
                    ) : error ? (
                        <ErrorMessage message={error} />
                    ) : (
                        <div className="overflow-x-auto px-6 py-6">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="text-navy bg-gray-light border-b">
                                        <th className="p-2 text-left font-semibold"><FaFlask className="inline mr-1" /> Test Name</th>
                                        <th className="p-2 text-left font-semibold"><FaDollarSign className="inline mr-1" /> Test Price</th>
                                        <th className="p-2 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {labtests.map((test) => (
                                        <tr key={test._id} className="border-b last:border-0 hover:bg-gray-light transition">
                                            <td className="p-2">{test.testName}</td>
                                            <td className="p-2">৳{Number(test.testPrice).toFixed(2)}</td>
                                            <td className="p-2 flex gap-2 justify-center">
                                                <Button variant="default" onClick={() => navigate(`/labtests/${test._id}`)} title="View"><FaEye /></Button>
                                                {user?.role === "admin" && (
                                                    <>
                                                        <Button variant="success" onClick={() => navigate(`/labtests/${test._id}/edit`)} title="Edit"><FaEdit /></Button>
                                                        <Button variant="danger" onClick={() => handleDelete(test._id)} title="Delete"><FaTrash /></Button>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </Card>
                {success && <div className="bg-green text-white px-4 py-2 rounded mt-4 text-center">{success}</div>}
                <DeleteConfirmationModal
                    open={modalOpen}
                    onClose={() => setModalOpen(false)}
                    onConfirm={confirmDelete}
                    loading={deleteId !== null}
                />
            </div>
        </div>
    );
};

export default LabTestListPage;
