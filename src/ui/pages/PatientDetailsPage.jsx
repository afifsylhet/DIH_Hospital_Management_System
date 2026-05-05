import React, { useEffect, useState } from "react";
import axios from "../axiosConfig";
import { useParams, useNavigate } from "react-router-dom";
import { FaRegUser, FaUserInjured, FaTransgender, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaCalendarAlt, FaCalendarCheck, FaIdBadge, FaUser } from "react-icons/fa";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { useUser } from "../components/UserContext";

const PatientDetailsPage = () => {
    const { id } = useParams();
    const { user } = useUser();
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPatient = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/patients/${id}`);
                setPatient(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch patient.");
            } finally {
                setLoading(false);
            }
        };
        fetchPatient();
    }, [id]);

    const navigate = useNavigate();
    if (loading) return <div className="text-center py-8 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-8">{error}</div>;
    if (!patient) return null;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-xl mx-auto">
                <Card className="p-0">
                    <div className="flex justify-between items-center border-b border-gray px-6 py-4 bg-gradient-to-r from-lightblue to-navy rounded-t-2xl">
                        <h1 className="text-2xl font-bold text-white flex items-center gap-2"><FaRegUser className="text-2xl" /> Patient Details</h1>
                        <div className="flex gap-2">
                            <Button variant="default" onClick={() => navigate(-1)} className="bg-white text-navy border-navy">Back</Button>
                            {user?.role === "admin" && (
                                <>
                                    <Button variant="primary" onClick={() => navigate(`/patients/${id}/edit`)} className="bg-lightblue text-white">Edit</Button>
                                    <Button variant="danger" onClick={() => {/* add delete logic if needed */ }} className="bg-error text-white">Delete</Button>
                                </>
                            )}
                        </div>
                    </div>
                    <div className="px-6 py-6 grid grid-cols-1 gap-4">
                        <div className="flex items-center gap-3">
                            <FaRegUser className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Name:</span>
                            <span className="text-gray-dark">{patient.name}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUserInjured className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Age:</span>
                            <span className="text-gray-dark">{patient.age}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaTransgender className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Gender:</span>
                            <span className="text-gray-dark">{patient.gender}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaPhoneAlt className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Phone:</span>
                            <span className="text-gray-dark">{patient.phone}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaEnvelope className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Email:</span>
                            <span className="text-gray-dark">{patient.email}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaMapMarkerAlt className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Address:</span>
                            <span className="text-gray-dark">{patient.address}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUser className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Type:</span>
                            <span className="text-gray-dark">{patient.type}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaCalendarAlt className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Admission Date:</span>
                            <span className="text-gray-dark">{patient.admissionDate}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaCalendarCheck className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">Discharge Date:</span>
                            <span className="text-gray-dark">{patient.dischargeDate || <span className="italic text-gray">N/A</span>}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaIdBadge className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">User ID:</span>
                            <span className="text-gray-dark">{patient.userId}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <FaUser className="text-lightblue text-lg" />
                            <span className="font-semibold text-navy">User Name:</span>
                            <span className="text-gray-dark">{patient.userName}</span>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    );
};

export default PatientDetailsPage;
