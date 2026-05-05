import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { downloadInvoicesCSV } from "./downloadInvoicesCSV";
import { formatDate } from '../utils/dateUtils';

const columns = [
    { key: "invoiceNo", label: "Invoice No" },
    { key: "patient", label: "Patient Name" },
    { key: "patientPhone", label: "Patient Phone" },
    { key: "grandTotal", label: "Grand Total" },
    { key: "discount", label: "Discount" },
    { key: "payableAmount", label: "Payable Amount" },
    { key: "date", label: "Date" },
];

const InvoiceListPage = () => {
    const [invoices, setInvoices] = useState([]);
    const [filteredInvoices, setFilteredInvoices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState(null);
    const [patientSearchQuery, setPatientSearchQuery] = useState("");
    const [patientSearchResults, setPatientSearchResults] = useState([]);
    const [selectedPatientFilter, setSelectedPatientFilter] = useState(null);
    const { user } = useUser();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchInvoices = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/invoices");
                setInvoices(res.data);
                setFilteredInvoices(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch invoices.");
            } finally {
                setLoading(false);
            }
        };
        fetchInvoices();
    }, []);

    // Patient search functionality
    useEffect(() => {
        const searchPatients = async () => {
            if (patientSearchQuery.trim().length < 2) {
                setPatientSearchResults([]);
                return;
            }
            try {
                const res = await axios.get(`/api/patients/search?query=${patientSearchQuery}`);
                setPatientSearchResults(res.data);
            } catch (err) {
                console.error("Patient search failed:", err);
            }
        };

        const debounceTimer = setTimeout(searchPatients, 300);
        return () => clearTimeout(debounceTimer);
    }, [patientSearchQuery]);

    // Filter invoices by selected patient
    useEffect(() => {
        if (selectedPatientFilter) {
            const filtered = invoices.filter(inv => inv.patientId === selectedPatientFilter._id);
            setFilteredInvoices(filtered);
        } else {
            setFilteredInvoices(invoices);
        }
    }, [selectedPatientFilter, invoices]);

    const handlePatientFilterSelect = (patient) => {
        setSelectedPatientFilter(patient);
        setPatientSearchQuery(patient.name);
        setPatientSearchResults([]);
    };

    const clearPatientFilter = () => {
        setSelectedPatientFilter(null);
        setPatientSearchQuery("");
        setFilteredInvoices(invoices);
    };

    const handleDelete = (invoice) => {
        setSelectedInvoice(invoice);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        setDeleteId(selectedInvoice._id);
        try {
            await axios.delete(`/api/invoices/${selectedInvoice._id}`);
            setInvoices((prev) => prev.filter((inv) => inv._id !== selectedInvoice._id));
            setFilteredInvoices((prev) => prev.filter((inv) => inv._id !== selectedInvoice._id));
            setModalOpen(false);
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
        } finally {
            setDeleteId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-5xl mx-auto">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
                    <h1 className="text-2xl font-bold text-navy">Invoices</h1>
                    <div className="flex gap-2">
                        <Button variant="primary" className="flex items-center gap-2" onClick={() => navigate("/billing/new-invoice")}>New Invoice</Button>
                        {user?.role === "admin" && (
                            <Button
                                variant="success"
                                className="flex items-center gap-2"
                                onClick={() => downloadInvoicesCSV(filteredInvoices)}
                                title="Download CSV"
                            >
                                Download CSV
                            </Button>
                        )}
                    </div>
                </div>

                {/* Patient Filter */}
                <Card className="mb-4">
                    <div className="p-4">
                        <h3 className="text-lg font-semibold text-navy mb-3">Filter by Patient</h3>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <input
                                    type="text"
                                    className="w-full px-3 py-2 border border-gray rounded-md focus:outline-none focus:ring-2 focus:ring-navy"
                                    placeholder="Search patient by name or phone..."
                                    value={patientSearchQuery}
                                    onChange={(e) => setPatientSearchQuery(e.target.value)}
                                />
                                {patientSearchResults.length > 0 && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray rounded-md shadow-lg max-h-60 overflow-y-auto">
                                        {patientSearchResults.map((patient) => (
                                            <div
                                                key={patient._id}
                                                className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                                                onClick={() => handlePatientFilterSelect(patient)}
                                            >
                                                <div className="font-medium">{patient.name}</div>
                                                <div className="text-sm text-gray-600">
                                                    Phone: {patient.phone}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            {selectedPatientFilter && (
                                <Button variant="default" onClick={clearPatientFilter}>Clear Filter</Button>
                            )}
                        </div>
                        {selectedPatientFilter && (
                            <div className="mt-3 p-2 bg-blue-50 border border-blue-200 rounded-md">
                                <span className="text-sm font-medium">Filtering by: </span>
                                <span className="text-sm">{selectedPatientFilter.name} ({selectedPatientFilter.phone})</span>
                            </div>
                        )}
                    </div>
                </Card>

                <Card>
                    {loading ? (
                        <div className="text-center py-8 text-gray-dark">Loading...</div>
                    ) : error ? (
                        <div className="text-error text-center py-8">{error}</div>
                    ) : (
                        <Table
                            columns={columns}
                            data={filteredInvoices.map((inv) => ({
                                ...inv,
                                date: formatDate(inv.date),
                                grandTotal: `৳${inv.grandTotal ? Number(inv.grandTotal).toFixed(2) : "0.00"}`,
                                discount: `৳${inv.discount ? Number(inv.discount).toFixed(2) : "0.00"}`,
                                payableAmount: `৳${inv.payableAmount !== undefined ? Number(inv.payableAmount).toFixed(2) : (inv.grandTotal ? Number(inv.grandTotal).toFixed(2) : "0.00")}`,
                            }))}
                            renderActions={(row) => (
                                <>
                                    <Button variant="primary" className="px-2 py-1" onClick={() => navigate(`/invoices/${row._id}`)} title="View">
                                        <MdVisibility />
                                    </Button>
                                    {user?.role === "admin" && (
                                        <Button variant="danger" className="px-2 py-1" onClick={() => handleDelete(row)} title="Delete">
                                            <MdDelete />
                                        </Button>
                                    )}
                                </>
                            )}
                        />
                    )}
                </Card>
                <Modal
                    open={modalOpen}
                    title="Delete Invoice"
                    onClose={() => setModalOpen(false)}
                    actions={[
                        <Button key="cancel" variant="default" onClick={() => setModalOpen(false)}>Cancel</Button>,
                        user?.role === "admin" && (
                            <Button key="delete" variant="danger" loading={!!deleteId} onClick={confirmDelete}>Delete</Button>
                        ),
                    ].filter(Boolean)}
                >
                    Are you sure you want to delete this invoice? This action cannot be undone.
                </Modal>
            </div>
        </div>
    );
};

export default InvoiceListPage;
