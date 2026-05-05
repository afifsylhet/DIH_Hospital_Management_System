import React, { useEffect, useState, useMemo } from "react";
import { useUser } from "../components/UserContext";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import { MdVisibility, MdEdit, MdDelete, MdWarning } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { saveAs } from "file-saver";
import { formatDate, formatDateTime } from '../utils/dateUtils';

// Table columns
const columns = [
    { key: "name", label: "Name" },
    { key: "batchNo", label: "Batch No" },
    { key: "purchasePrice", label: "Purchase Price" },
    { key: "salePrice", label: "Sale Price" },
    { key: "quantity", label: "Quantity" },
    { key: "fixedQuantity", label: "Fixed Quantity" }, // Show fixedQuantity in table
    { key: "expiryDate", label: "Expiry Date" },
];

const MedicineListPage = () => {
    const [medicines, setMedicines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteId, setDeleteId] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedMed, setSelectedMed] = useState(null);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    // Fetch medicines
    useEffect(() => {
        const fetchMeds = async () => {
            setLoading(true);
            setError("");
            try {
                const token = localStorage.getItem("token");
                const res = await axios.get("/api/medicines", {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setMedicines(res.data);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch medicines");
            } finally {
                setLoading(false);
            }
        };
        fetchMeds();
    }, []);

    // Filtered medicines by search
    const filteredMedicines = useMemo(() => {
        return medicines.filter((med) =>
            med.name.toLowerCase().includes(search.toLowerCase())
        );
    }, [medicines, search]);

    // CSV download
    const handleDownloadCSV = () => {
        if (!medicines.length) return;
        const headers = [
            "Name",
            "Batch No",
            "Purchase Price",
            "Sale Price",
            "Quantity",
            "Fixed Quantity",
            "Expiry Date",
            "User Name",
            "Created At",
        ].join(",");
        const rows = medicines.map((med) =>
            [
                med.name,
                med.batchNo,
                med.purchasePrice,
                med.salePrice,
                med.quantity,
                med.fixedQuantity,
                med.expiryDate,
                med.userName,
                med.createdAt
                    ? formatDateTime(med.createdAt)
                    : "",
            ].join(",")
        );
        const csv = [headers, ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        saveAs(blob, "medicines.csv");
    };

    // Delete medicine
    const handleDelete = (med) => {
        setSelectedMed(med);
        setModalOpen(true);
    };

    const confirmDelete = async () => {
        if (!selectedMed) return;
        setDeleteId(selectedMed._id);
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`/api/medicines/${selectedMed._id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setMedicines((prev) =>
                prev.filter((m) => m._id !== selectedMed._id)
            );
            setModalOpen(false);
        } catch (err) {
            alert(err.response?.data?.message || "Failed to delete medicine");
        } finally {
            setDeleteId(null);
        }
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-2">
                    <h1 className="text-2xl font-bold text-navy">Medicines</h1>
                    <input
                        type="text"
                        className="px-3 py-2 rounded border border-gray bg-gray-light text-navy w-full sm:w-64"
                        placeholder="Search medicines..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    {user?.role === "admin" && (
                        <Button
                            variant="primary"
                            onClick={handleDownloadCSV}
                            className="ml-4"
                        >
                            Download CSV
                        </Button>
                    )}
                </div>

                {/* Table */}
                <Card>
                    {loading ? (
                        <div className="text-center py-8 text-gray-dark">
                            Loading...
                        </div>
                    ) : error ? (
                        <div className="text-error text-center py-8">
                            {error}
                        </div>
                    ) : (
                        <Table
                            columns={columns}
                            data={filteredMedicines.map((med) => {
                                const isExpired =
                                    new Date(med.expiryDate) < new Date();
                                const purchasePrice =
                                    typeof med.purchasePrice === "number"
                                        ? med.purchasePrice
                                        : parseFloat(med.purchasePrice) || 0;
                                const salePrice =
                                    typeof med.salePrice === "number"
                                        ? med.salePrice
                                        : parseFloat(med.salePrice) || 0;

                                return {
                                    ...med,
                                    batchNo: med.batchNo,
                                    purchasePrice: `৳${purchasePrice.toFixed(2)}`,
                                    salePrice: `৳${salePrice.toFixed(2)}`,
                                    fixedQuantity: med.fixedQuantity, // Render fixedQuantity
                                    expiryDate: (
                                        <span
                                            className={
                                                isExpired
                                                    ? "text-error font-semibold flex items-center gap-1"
                                                    : ""
                                            }
                                        >
                                            {isExpired && (
                                                <MdWarning
                                                    className="text-warning"
                                                    title="Expired"
                                                />
                                            )}
                                            {formatDate(med.expiryDate)}
                                        </span>
                                    ),
                                };
                            })}
                            renderActions={(row) => (
                                <>
                                    <Button
                                        variant="primary"
                                        className="px-2 py-1"
                                        onClick={() =>
                                            navigate(`/medicines/${row._id}`)
                                        }
                                        title="View"
                                    >
                                        <MdVisibility />
                                    </Button>
                                    {user?.role === "admin" && (
                                        <Button
                                            variant="default"
                                            className="px-2 py-1"
                                            onClick={() =>
                                                navigate(
                                                    `/medicines/edit/${row._id}`
                                                )
                                            }
                                            title="Edit"
                                        >
                                            <MdEdit />
                                        </Button>
                                    )}
                                    {user?.role === "admin" && (
                                        <Button
                                            variant="error"
                                            className="px-2 py-1"
                                            onClick={() => handleDelete(row)}
                                            title="Delete"
                                        >
                                            <MdDelete />
                                        </Button>
                                    )}
                                </>
                            )}
                        />
                    )}
                </Card>

                {/* Delete confirmation modal */}
                <Modal open={modalOpen} onClose={() => setModalOpen(false)}>
                    <div className="p-6">
                        <h2 className="text-lg font-bold mb-4">
                            Confirm Delete
                        </h2>
                        <p>
                            Are you sure you want to delete{" "}
                            <span className="font-semibold">
                                {selectedMed?.name}
                            </span>
                            ?
                        </p>
                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                variant="default"
                                onClick={() => setModalOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="error"
                                loading={deleteId === selectedMed?._id}
                                onClick={confirmDelete}
                            >
                                Delete
                            </Button>
                        </div>
                    </div>
                </Modal>

                {/* End main container */}
            </div>
        </div>
    );
};

export default MedicineListPage;
