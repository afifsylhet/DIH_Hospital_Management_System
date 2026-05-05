import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { formatDateTime } from "../utils/dateUtils";

const columns = [
    { key: "invoiceNo", label: "Invoice No" }, // Add invoiceNo column
    { key: "category", label: "Category" },
    { key: "itemName", label: "Item Name" },
    { key: "price", label: "Price" },
    { key: "discount", label: "Discount" },
    { key: "adjustedAmount", label: "Adjusted Amount" },
    { key: "userName", label: "User Name" },
    { key: "createdAt", label: "Created At" },
    { key: "remarks", label: "Remarks" },
];

const IncomeListPage = () => {
    const [incomes, setIncomes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedIncome, setSelectedIncome] = useState(null);
    const [filter, setFilter] = useState("");
    const [sortDesc, setSortDesc] = useState(true);
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [dateFiltered, setDateFiltered] = useState([]);
    const [isFiltered, setIsFiltered] = useState(false);
    const navigate = useNavigate();
    const { user } = useUser();

    // CSV helper
    const downloadCSV = () => {
        import('papaparse').then(Papa => {
            const csv = Papa.unparse(isFiltered ? dateFiltered : sorted);
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'incomes.csv';
            a.click();
            window.URL.revokeObjectURL(url);
        });
    };

    // Date range filter logic
    const handleDateFilter = () => {
        let result = [...sorted];
        if (dateFrom && dateTo) {
            result = result.filter(i => {
                const created = new Date(i.createdAt);
                const from = new Date(dateFrom);
                const to = new Date(dateTo);
                created.setHours(0, 0, 0, 0);
                from.setHours(0, 0, 0, 0);
                to.setHours(23, 59, 59, 999);
                return created >= from && created <= to;
            });
        } else if (dateFrom) {
            const from = new Date(dateFrom);
            from.setHours(0, 0, 0, 0);
            result = result.filter(i => {
                const created = new Date(i.createdAt);
                created.setHours(0, 0, 0, 0);
                return created >= from;
            });
        } else if (dateTo) {
            const to = new Date(dateTo);
            to.setHours(23, 59, 59, 999);
            result = result.filter(i => {
                const created = new Date(i.createdAt);
                created.setHours(0, 0, 0, 0);
                return created <= to;
            });
        }
        setDateFiltered(result);
        setIsFiltered(true);
    };

    const handleClearFilter = () => {
        setDateFrom("");
        setDateTo("");
        setDateFiltered([]);
        setIsFiltered(false);
    };

    useEffect(() => {
        const fetchIncomes = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/incomes");
                setIncomes(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch incomes.");
            } finally {
                setLoading(false);
            }
        };
        fetchIncomes();
    }, []);

    const handleDelete = (income) => {
        setSelectedIncome(income);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        setDeleteId(selectedIncome._id);
        try {
            await axios.delete(`/api/incomes/${selectedIncome._id}`);
            setIncomes((prev) => prev.filter((inc) => inc._id !== selectedIncome._id));
            setModalOpen(false);
        } catch (err) {
            setError(err.response?.data?.message || "Delete failed.");
        } finally {
            setDeleteId(null);
        }
    };

    console.log(incomes);

    // Filtering and sorting
    const filtered = filter ? incomes.filter(i => i.category === filter) : incomes;
    const sorted = [...filtered].sort((a, b) => sortDesc ? new Date(b.createdAt) - new Date(a.createdAt) : new Date(a.createdAt) - new Date(b.createdAt));

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl font-bold text-navy mb-6">Incomes</h1>
                <div className="flex flex-wrap gap-2 mb-4 items-center bg-white rounded-lg p-4 shadow-sm border border-gray">
                    <label className="text-navy font-semibold">Category:</label>
                    <select className="px-3 py-2 rounded border border-gray bg-gray-light text-navy" value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="">All</option>
                        <option value="Doctor consultation fee">Doctor consultation fee</option>
                        <option value="Admission Fee">Admission Fee</option>
                        <option value="Diagnostic Test Fee">Diagnostic Test Fee</option>
                        <option value="Medicine Cost">Medicine Cost</option>
                        <option value="Cavin/Bed Charge">Cavin/Bed Charge</option>
                        <option value="OT Charge">OT Charge</option>
                        <option value="Discharge Fee">Discharge Fee</option>
                        <option value="Service Charge">Service Charge</option>
                        <option value="C - Section Package">C - Section Package</option>
                        <option value="Normal Delivery Package">Normal Delivery Package</option>
                        <option value="Others Fee/Charge">Others Fee/Charge</option>
                    </select>
                    <Button variant="primary" onClick={() => setSortDesc(!sortDesc)}>
                        Sort by Date {sortDesc ? "\u2193" : "\u2191"}
                    </Button>
                    <div className="flex items-center gap-2 ml-4">
                        <label className="text-navy font-semibold">From:</label>
                        <input type="date" className="px-3 py-2 rounded border border-gray bg-gray-light text-navy" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
                        <label className="text-navy font-semibold">To:</label>
                        <input type="date" className="px-3 py-2 rounded border border-gray bg-gray-light text-navy" value={dateTo} onChange={e => setDateTo(e.target.value)} />
                        <Button variant="primary" className="ml-2" onClick={handleDateFilter}>Filter</Button>
                        <Button variant="default" className="ml-2" onClick={handleClearFilter}>Clear</Button>
                    </div>
                    {user?.role === "admin" && (
                        <Button variant="success" className="ml-4" onClick={downloadCSV}>Download CSV</Button>
                    )}
                </div>
                <Card>
                    {loading ? (
                        <div className="text-center py-8 text-gray-dark">Loading...</div>
                    ) : error ? (
                        <div className="text-error text-center py-8">{error}</div>
                    ) : (
                        <Table
                            columns={columns}
                            data={(isFiltered ? dateFiltered : sorted).map((inc) => ({
                                ...inc,
                                itemName: inc?.itemName,
                                price: `৳${inc.price ? Number(inc.price).toFixed(2) : "0.00"}`,
                                discount: inc.discount ? `৳${Number(inc.discount).toFixed(2)}` : `৳0.00`,
                                adjustedAmount: inc.adjustedAmount !== undefined
                                    ? `৳${Number(inc.adjustedAmount).toFixed(2)}`
                                    : (inc.price ? `৳${Number(inc.price).toFixed(2)}` : `৳0.00`),
                                createdAt: inc.createdAt ? formatDateTime(new Date(inc.createdAt)) : "",
                            }))}
                            renderActions={(row) => (
                                <>
                                    <Button variant="primary" className="px-2 py-1" onClick={() => navigate(`/incomes/${row._id}`)} title="View">
                                        <MdVisibility />
                                    </Button>
                                    {user?.role === "admin" && (
                                        <Button variant="danger" className="px-2 py-1" onClick={() => handleDelete(row)} loading={deleteId === row._id} title="Delete">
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
                    title="Delete Income"
                    onClose={() => setModalOpen(false)}
                    actions={[
                        <Button key="cancel" variant="default" onClick={() => setModalOpen(false)}>Cancel</Button>,
                        user?.role === "admin" && (
                            <Button key="delete" variant="danger" loading={!!deleteId} onClick={confirmDelete}>Delete</Button>
                        ),
                    ].filter(Boolean)}
                >
                    Are you sure you want to delete this income? This action cannot be undone.
                </Modal>
            </div>
        </div>
    );
};

export default IncomeListPage;
