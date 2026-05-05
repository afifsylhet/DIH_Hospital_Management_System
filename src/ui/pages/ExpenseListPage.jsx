import React, { useEffect, useState } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import Toast from "../components/ui/Toast";
import { Link, useNavigate } from "react-router-dom";
import { MdVisibility, MdEdit, MdDelete } from "react-icons/md";
import { formatDate, formatDateTime } from '../utils/dateUtils';

const ExpenseListPage = () => {
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [toast, setToast] = useState({ type: "", message: "" });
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
            const dataToExport = (isFiltered ? dateFiltered : sorted).map(exp => ({
                'Voucher No': exp.voucherNo || 'N/A',
                'Date': formatDate(exp.date),
                'Paid To': exp.paidTo || 'N/A',
                'Phone Number': exp.phoneNumber || 'N/A',
                'Address': exp.address || 'N/A',
                'Category': exp.category || 'N/A',
                'Amount (৳)': typeof exp.amount === "number" ? exp.amount.toFixed(2) : Number(exp.amount || 0).toFixed(2),
                'Amount in Words': exp.amountInWords || 'N/A',
                'Purpose/Details': exp.details || 'N/A',
                'Remarks': exp.remarks || 'None',
                'Created By': exp.userName || 'N/A',
                'User ID': exp.userId || 'N/A',
                'Created At': exp.createdAt ? formatDateTime(exp.createdAt) : 'N/A',
                'Updated At': exp.updatedAt ? formatDateTime(exp.updatedAt) : 'N/A'
            }));

            const csv = Papa.unparse(dataToExport);
            const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `expenses_${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            window.URL.revokeObjectURL(url);
        });
    };

    // Date range filter logic
    const handleDateFilter = () => {
        let result = [...sorted];
        if (dateFrom && dateTo) {
            result = result.filter(e => {
                const created = new Date(e.date);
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
            result = result.filter(e => {
                const created = new Date(e.date);
                created.setHours(0, 0, 0, 0);
                return created >= from;
            });
        } else if (dateTo) {
            const to = new Date(dateTo);
            to.setHours(23, 59, 59, 999);
            result = result.filter(e => {
                const created = new Date(e.date);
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
        const fetchExpenses = async () => {
            setLoading(true);
            try {
                const res = await axios.get("/api/expenses");
                setExpenses(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch expenses.");
            } finally {
                setLoading(false);
            }
        };
        fetchExpenses();
    }, []);

    const handleDelete = (id) => {
        setDeleteId(id);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        try {
            await axios.delete(`/api/expenses/${deleteId}`);
            setExpenses((prev) => prev.filter((e) => e._id !== deleteId));
            setToast({ type: "success", message: "Expense deleted." });
        } catch (err) {
            setToast({ type: "error", message: err.response?.data?.message || "Delete failed." });
        } finally {
            setModalOpen(false);
            setDeleteId(null);
        }
    };

    // Filtering and sorting
    const filtered = filter ? expenses.filter(e => e.category === filter) : expenses;
    const sorted = [...filtered].sort((a, b) => sortDesc ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date));

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-wrap gap-2 mb-4 items-center bg-white rounded-lg p-4 shadow-sm border border-gray">
                    <label className="text-navy font-semibold">Category:</label>
                    <select className="px-3 py-2 rounded border border-gray bg-gray-light text-navy" value={filter} onChange={e => setFilter(e.target.value)}>
                        <option value="">All</option>
                        <option value="Surgeon/Doctor Charge">Surgeon/Doctor Charge</option>
                        <option value="Anesthesia Doctor Charge">Anesthesia Doctor Charge</option>
                        <option value="Medicine Cost">Medicine Cost</option>
                        <option value="Medical Supply Cost">Medical Supply Cost</option>
                        <option value="Oxygen Cost">Oxygen Cost</option>
                        <option value="Staff Salary">Staff Salary</option>
                        <option value="Stationaries">Stationaries</option>
                        <option value="Repair and Maintenance">Repair and Maintenance</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Travel Costs">Travel Costs</option>
                        <option value="Food and Refreshment">Food and Refreshment</option>
                        <option value="Other Cost">Other Cost</option>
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
                        <div className="text-center py-10 text-gray-dark">Loading...</div>
                    ) : error ? (
                        <div className="text-error text-center py-10">{error}</div>
                    ) : (isFiltered ? dateFiltered.length === 0 : sorted.length === 0) ? (
                        <div className="text-center py-10 text-gray-dark">No expenses found.</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm">
                                <thead>
                                    <tr className="text-navy bg-gray-light border-b">
                                        <th className="p-2 text-left font-semibold">Paid To</th>
                                        <th className="p-2 text-left font-semibold">Category</th>
                                        <th className="p-2 text-left font-semibold">Amount</th>
                                        <th className="p-2 text-left font-semibold">Date</th>
                                        <th className="p-2 text-left font-semibold">Remarks</th>
                                        <th className="p-2 text-center font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {(isFiltered ? dateFiltered : sorted).map((exp) => (
                                        <tr key={exp._id} className="border-b last:border-0">
                                            <td className="p-2">{exp.paidTo}</td>
                                            <td className="p-2">{exp.category}</td>
                                            <td className="p-2">৳{typeof exp.amount === "number" ? exp.amount.toFixed(2) : Number(exp.amount || 0).toFixed(2)}</td>
                                            <td className="p-2">{formatDate(exp.date)}</td>
                                            <td className="p-2">{exp.remarks || <span className="italic text-gray">None</span>}</td>
                                            <td className="p-2 flex gap-2 justify-center">
                                                <Button variant="default" onClick={() => navigate(`/expenses/${exp._id}`)} title="View"><MdVisibility /></Button>
                                                {user?.role === "admin" && (
                                                    <>
                                                        <Button variant="success" onClick={() => navigate(`/expenses/${exp._id}/edit`)} title="Edit"><MdEdit /></Button>
                                                        <Button variant="danger" onClick={() => handleDelete(exp._id)} title="Delete"><MdDelete /></Button>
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
            </div>
            <Modal
                open={modalOpen}
                title="Delete Expense"
                onClose={() => setModalOpen(false)}
                actions={[
                    <Button key="cancel" variant="default" onClick={() => setModalOpen(false)}>Cancel</Button>,
                    user?.role === "admin" && (
                        <Button key="delete" variant="danger" onClick={confirmDelete}>Delete</Button>
                    ),
                ].filter(Boolean)}
            >
                Are you sure you want to delete this expense? This action cannot be undone.
            </Modal>
            <Toast type={toast.type} message={toast.message} onClose={() => setToast({ type: "", message: "" })} />
        </div>
    );
};

export default ExpenseListPage;
