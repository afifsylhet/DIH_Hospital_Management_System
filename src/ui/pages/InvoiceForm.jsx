import LabTestSelect from "../components/LabTestSelect";
import React, { useEffect, useState } from "react";
import Select from "react-select";

import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import FormInput from "../components/ui/FormInput";
import FormSelect from "../components/ui/FormSelect";

import Modal from "../components/ui/Modal";
import { MdAdd, MdRemoveCircle, MdSave, MdCancel, MdArrowBack, MdPrint } from "react-icons/md";
import { FaRegUser, FaPhoneAlt, FaCalendarAlt, FaPills } from "react-icons/fa";
import { useUser } from "../components/UserContext";
import { formatDate } from "../utils/dateUtils";

const defaultIncomeItem = { itemName: "", category: "", subCategory: "", unit: 1, unitPrice: 0, totalPrice: 0, remarks: "", medicines: [] };

const InvoiceForm = () => {
    const { id } = useParams();
    const isEdit = Boolean(id);
    const [form, setForm] = useState({
        patient: "",
        patientPhone: "",
        patientId: "",
        date: new Date().toISOString().slice(0, 10),
        incomeItems: [{ ...defaultIncomeItem }],
        initialPayment: 0,
        paymentMethod: "Cash"
    });
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientSearchQuery, setPatientSearchQuery] = useState("");
    const [patientSearchResults, setPatientSearchResults] = useState([]);
    const [previousInvoices, setPreviousInvoices] = useState([]);
    const [medicines, setMedicines] = useState([]);
    const [labTests, setLabTests] = useState([]);
    // Fetch lab tests for Diagnostic Test Fee
    useEffect(() => {
        const fetchLabTests = async () => {
            try {
                const res = await axios.get("/api/labtests");
                setLabTests(res.data);
            } catch { }
        };
        fetchLabTests();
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

    // Fetch previous invoices when patient is selected
    useEffect(() => {
        if (selectedPatient && selectedPatient._id) {
            const fetchPreviousInvoices = async () => {
                try {
                    const res = await axios.get(`/api/invoices/patient/${selectedPatient._id}`);
                    setPreviousInvoices(res.data);
                } catch (err) {
                    console.error("Failed to fetch previous invoices:", err);
                }
            };
            fetchPreviousInvoices();
        }
    }, [selectedPatient]);

    const handlePatientSelect = (patient) => {
        setSelectedPatient(patient);
        setForm({
            ...form,
            patient: patient.name,
            patientPhone: patient.phone,
            patientId: patient._id,
            patientGender: patient.gender || "",
            patientAge: patient.age || "",
            patientAddress: patient.address || ""
        });
        setPatientSearchQuery(patient.name);
        setPatientSearchResults([]);
    };

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [showMedModal, setShowMedModal] = useState(false);
    const [medSelection, setMedSelection] = useState([]);
    const [activeMedItemIdx, setActiveMedItemIdx] = useState(null);
    const [medModalError, setMedModalError] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        const fetchMedicines = async () => {
            try {
                const res = await axios.get("/api/medicines");
                setMedicines(res.data);
            } catch { }
        };
        fetchMedicines();
        if (isEdit) {
            const fetchInvoice = async () => {
                try {
                    const res = await axios.get(`/api/invoices/${id}`);
                    // Ensure all amounts and medicine quantities are numbers
                    const loaded = {
                        ...res.data,
                        date: res.data.date.slice(0, 10),
                        incomeItems: Array.isArray(res.data.incomeItems)
                            ? res.data.incomeItems.map(item => ({
                                ...item,
                                amount: Number(item.amount)
                            }))
                            : [],
                        medicines: Array.isArray(res.data.medicines)
                            ? res.data.medicines.map(med => ({
                                ...med,
                                quantity: Number(med.quantity)
                            }))
                            : [],
                    };
                    setForm(loaded);
                } catch { }
            };
            fetchInvoice();
        }
    }, [id, isEdit]);

    useEffect(() => {
        if (!isEdit && user) {
            setForm(f => ({ ...f, userId: user._id, userName: user.name }));
        }
    }, [user, isEdit, id]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleIncomeItemChange = (idx, e) => {
        const { name, value } = e.target;
        const items = [...form.incomeItems];
        if (name === "unit" || name === "unitPrice") {
            items[idx][name] = Number(value);
        } else {
            items[idx][name] = value;
        }
        // Auto-fill itemName/unitPrice for special categories
        if (name === "category") {
            if (value === "Medicine Cost") {
                const meds = items[idx].medicines;
                if (Array.isArray(meds) && meds.length === 1) {
                    const medObj = medicines.find(m => m._id === meds[0].id);
                    if (medObj) {
                        items[idx].itemName = medObj.name;
                        items[idx].unit = meds[0].quantity;
                        items[idx].unitPrice = medObj.salePrice;
                        items[idx].totalPrice = meds[0].quantity * medObj.salePrice;
                    }
                } else {
                    items[idx].itemName = "";
                    items[idx].unit = 1;
                    items[idx].unitPrice = 0;
                    items[idx].totalPrice = 0;
                }
            } else if (value === "Diagnostic Test Fee") {
                // Reset test selection
                items[idx].labTestId = "";
                items[idx].itemName = "";
                items[idx].unitPrice = 0;
                items[idx].unit = 1;
                items[idx].totalPrice = 0;
            } else {
                items[idx].itemName = value;
            }
        }
        // Auto-calculate totalPrice
        items[idx].totalPrice = Number(items[idx].unit) * Number(items[idx].unitPrice);
        setForm(f => ({ ...f, incomeItems: items }));
    };

    // Handle lab test selection for Diagnostic Test Fee
    const handleLabTestSelect = (idx, labTestId) => {
        const items = [...form.incomeItems];
        const test = labTests.find(t => t._id === labTestId);
        if (test) {
            items[idx].labTestId = labTestId;
            items[idx].itemName = test.testName;
            items[idx].unitPrice = Number(test.testPrice);
            items[idx].unit = 1;
            items[idx].totalPrice = Number(test.testPrice);
        } else {
            items[idx].labTestId = "";
            items[idx].itemName = "";
            items[idx].unitPrice = 0;
            items[idx].unit = 1;
            items[idx].totalPrice = 0;
        }
        setForm(f => ({ ...f, incomeItems: items }));
    };

    // Calculate grand total
    const grandTotal = form.incomeItems.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);

    const addIncomeItem = () => {
        setForm({ ...form, incomeItems: [...form.incomeItems, { ...defaultIncomeItem }] });
    };

    const removeIncomeItem = (idx) => {
        setForm({ ...form, incomeItems: form.incomeItems.filter((_, i) => i !== idx) });
    };

    const handleMedChange = (idx, field, value) => {
        if (field === "id") {
            const medObj = medicines.find(m => m._id === value);
            if (medObj && medObj.expiryDate && new Date(medObj.expiryDate) < new Date()) {
                alert(`Medicine '${medObj.name}' is expired.`);
                setShowMedModal(false);
                return;
            }
        }
        const meds = [...medSelection];
        if (field === "quantity") {
            meds[idx][field] = Number(value);
        } else {
            meds[idx][field] = value;
        }
        setMedSelection(meds);
    };

    // Open modal for a specific income item (by index)
    const openMedModal = (itemIdx) => {
        const item = form.incomeItems[itemIdx];
        const meds = Array.isArray(item.medicines) && item.medicines.length ? item.medicines : [{ id: "", quantity: 1 }];
        setMedSelection(meds);
        setActiveMedItemIdx(itemIdx);
        setShowMedModal(true);
    };

    const saveMedSelection = () => {
        if (activeMedItemIdx === null) return setShowMedModal(false);
        // Allow multiple medicines per item
        let normalized = medSelection
            .filter(med => med.id)
            .map(med => {
                const medObj = medicines.find(m => m._id === med.id);
                let quantity = Number(med.quantity);
                if (medObj && quantity > medObj.quantity) quantity = medObj.quantity;
                return { ...med, quantity };
            });
        // Compose itemName, unit, unitPrice, totalPrice for multiple medicines
        let itemName = normalized.map(med => {
            const medObj = medicines.find(m => m._id === med.id);
            return medObj ? medObj.name : "";
        }).filter(Boolean).join(", ");
        let unit = normalized.reduce((sum, med) => sum + Number(med.quantity), 0);
        let totalPrice = normalized.reduce((sum, med) => {
            const medObj = medicines.find(m => m._id === med.id);
            return sum + (medObj ? medObj.salePrice * Number(med.quantity) : 0);
        }, 0);
        let unitPrice = normalized.length === 1
            ? (() => { const medObj = medicines.find(m => m._id === normalized[0].id); return medObj ? medObj.salePrice : 0; })()
            : 0;
        setForm(f => {
            const items = [...f.incomeItems];
            items[activeMedItemIdx] = {
                ...items[activeMedItemIdx],
                medicines: normalized,
                itemName,
                unit,
                unitPrice,
                salePrice: unitPrice,
                totalPrice,
            };
            return { ...f, incomeItems: items };
        });
        setShowMedModal(false);
        setActiveMedItemIdx(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        // Validation: patientId is required
        if (!form.patientId) {
            setError('Please select a patient from the search results.');
            return;
        }

        // Validation: prevent submit if any itemName is empty
        const hasEmptyItemName = form.incomeItems.some(item => !item.itemName || item.itemName.trim() === "");
        if (hasEmptyItemName) {
            setError('Item Name is required for all income items.');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                ...form,
                userId: user?._id,
                userName: user?.name,
                grandTotal,
                initialPayment: Number(form.initialPayment) || 0,
                paymentMethod: form.paymentMethod || 'Cash',
                incomeItems: form.incomeItems.map(item => {
                    const { subCategory, ...rest } = item;
                    let medicines = rest.medicines;
                    if (Array.isArray(medicines)) {
                        medicines = medicines.map(med => {
                            let medObj = { ...med };
                            if (medObj.medicineId) {
                                // already present
                            } else if (medObj._id) {
                                medObj.medicineId = medObj._id;
                            } else if (medObj.id) {
                                medObj.medicineId = medObj.id;
                            }
                            medObj.quantity = Number(medObj.quantity) || 1;
                            delete medObj._id;
                            delete medObj.id;
                            return medObj;
                        });
                    }
                    // Remove backend-unexpected fields from income item
                    const cleanedRest = { ...rest };
                    delete cleanedRest._id;
                    delete cleanedRest.id;
                    // Strictly map category to allowed backend values
                    const allowedCategories = [
                        "Doctor consultation fee",
                        "Admission Fee",
                        "Diagnostic Test Fee",
                        "Medicine Cost",
                        "Cabin/Bed Charge",
                        "OT Charge",
                        "Discharge Fee",
                        "Service Charge",
                        "Others Fee/Charge",
                        "C - Section Package",
                        "Normal Delivery Package"
                    ];
                    let category = cleanedRest.category;
                    // Normalize category to match allowed values
                    if (category && !allowedCategories.includes(category)) {
                        if (category.toLowerCase().includes("doctor")) category = "Doctor consultation fee";
                        else if (category === "Cavin/Bed Charge" || category === "Cabin/Bed Charge") category = "Cabin/Bed Charge";
                        else if (category === "C - Section Package") category = "C - Section Package";
                        else if (category === "Normal Delivery Package") category = "Normal Delivery Package";
                        else if (category === "Diagnostic Test Fee") category = "Diagnostic Test Fee";
                        else if (category === "Medicine Cost") category = "Medicine Cost";
                        else if (category === "Admission Fee") category = "Admission Fee";
                        else if (category === "OT Charge") category = "OT Charge";
                        else if (category === "Discharge Fee") category = "Discharge Fee";
                        else if (category === "Service Charge") category = "Service Charge";
                        else if (category === "Others Fee/Charge") category = "Others Fee/Charge";
                    }
                    return {
                        ...cleanedRest,
                        category,
                        medicines,
                        unitPrice: Number(item.unitPrice),
                        totalPrice: Number(item.totalPrice)
                    };
                }),
            };
            let response;
            if (isEdit) {
                response = await axios.put(`/api/invoices/${id}`, payload);
                setSuccess("Invoice updated successfully.");
            } else {
                response = await axios.post("/api/invoices", payload);
                setSuccess("Invoice created successfully.");
                setForm({ patient: "", patientPhone: "", date: new Date().toISOString().slice(0, 10), incomeItems: [{ ...defaultIncomeItem }] });
                // Create incomes for each unique income item
                const createdInvoice = response.data;
                const now = new Date().toISOString();
                // Filter unique items by category, itemName, price, userName, createdAt
                const seen = new Set();
                const uniqueItems = form.incomeItems.filter(item => {
                    const key = [item.category, item.itemName, Number(item.totalPrice), user?.name, now].join("|");
                    if (seen.has(key)) return false;
                    seen.add(key);
                    return true;
                });
                await Promise.all(uniqueItems.map(async (item) => {
                    try {
                        await axios.post("/api/incomes", {
                            category: item.category,
                            itemName: item.itemName,
                            price: Number(item.totalPrice),
                            userName: user?.name,
                            createdAt: now,
                            remarks: item.remarks || ""
                        });
                    } catch (err) {
                        if (err.response?.data?.message && err.response.data.message.includes("Duplicate income entry detected")) {
                            // Skip duplicate and continue
                            return;
                        } else {
                            throw err;
                        }
                    }
                }));
                const invoiceId = isEdit ? id : response.data._id || response.data.id;
                navigate(`/invoices/${invoiceId}`);
                return;
            }
            // Redirect to detail page after update
            const invoiceId = isEdit ? id : response.data._id || response.data.id;
            navigate(`/invoices/${invoiceId}`);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to save invoice.");
        } finally {
            setLoading(false);
        }
    };

    // Print handler
    const handlePrint = () => {
        window.print();
    };

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-5xl mx-auto">
                <Card>
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
                        <h1 className="text-3xl font-bold text-navy text-center md:text-left">{isEdit ? "Edit Invoice" : "Create Invoice"}</h1>
                        <Button type="button" variant="default" className="flex items-center gap-2 print:hidden" onClick={handlePrint} title="Print Invoice">
                            <MdPrint className="text-lg" /> Print
                        </Button>
                    </div>
                    {error && <div className="text-error mb-4 text-center">{error}</div>}
                    {success && <div className="text-green mb-4 text-center">{success}</div>}
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Patient Info */}
                        <section className="bg-gray-light rounded-lg p-4 shadow-sm border border-gray mb-2">
                            <h2 className="text-lg font-semibold text-navy mb-4">Patient Information</h2>

                            {/* Patient Live Search */}
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-navy mb-2">
                                    <span className="flex items-center gap-2"><FaRegUser /> Search Patient</span>
                                </label>
                                <div className="relative">
                                    <input
                                        type="text"
                                        className="w-full px-3 py-2 border border-gray rounded-md focus:outline-none focus:ring-2 focus:ring-navy"
                                        placeholder="Search by name or phone number..."
                                        value={patientSearchQuery}
                                        onChange={(e) => setPatientSearchQuery(e.target.value)}
                                        disabled={isEdit}
                                    />
                                    {patientSearchResults.length > 0 && (
                                        <div className="absolute z-10 w-full mt-1 bg-white border border-gray rounded-md shadow-lg max-h-60 overflow-y-auto">
                                            {patientSearchResults.map((patient) => (
                                                <div
                                                    key={patient._id}
                                                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b last:border-b-0"
                                                    onClick={() => handlePatientSelect(patient)}
                                                >
                                                    <div className="font-medium">{patient.name}</div>
                                                    <div className="text-sm text-gray-600">
                                                        Phone: {patient.phone} | Age: {patient.age || 'N/A'} | Gender: {patient.gender || 'N/A'}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Display Selected Patient Info */}
                            {selectedPatient && (
                                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                    <h3 className="font-semibold text-navy mb-2">Selected Patient:</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                                        <div><strong>Name:</strong> {selectedPatient.name}</div>
                                        <div><strong>Phone:</strong> {selectedPatient.phone}</div>
                                        <div><strong>Age:</strong> {selectedPatient.age || 'N/A'}</div>
                                        <div><strong>Gender:</strong> {selectedPatient.gender || 'N/A'}</div>
                                        {selectedPatient.address && (
                                            <div className="md:col-span-2"><strong>Address:</strong> {selectedPatient.address}</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Previous Invoices */}
                            {previousInvoices.length > 0 && (
                                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
                                    <h3 className="font-semibold text-navy mb-2">Previous Invoices:</h3>
                                    <div className="max-h-40 overflow-y-auto">
                                        <table className="w-full text-sm">
                                            <thead className="bg-gray-100 sticky top-0">
                                                <tr>
                                                    <th className="p-2 text-left">Invoice No</th>
                                                    <th className="p-2 text-left">Date</th>
                                                    <th className="p-2 text-left">Total</th>
                                                    <th className="p-2 text-left">Paid</th>
                                                    <th className="p-2 text-left">Balance</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {previousInvoices.map((inv) => (
                                                    <tr key={inv._id} className="border-b">
                                                        <td className="p-2">{inv.invoiceNo}</td>
                                                        <td className="p-2">{formatDate(new Date(inv.date))}</td>
                                                        <td className="p-2">৳{Number(inv.grandTotal).toFixed(2)}</td>
                                                        <td className="p-2">৳{Number(inv.totalPaid || 0).toFixed(2)}</td>
                                                        <td className="p-2 font-bold text-red-600">৳{Number(inv.balance || inv.grandTotal).toFixed(2)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <FormInput label={<span className="flex items-center gap-2"><FaCalendarAlt /> Date</span>} name="date" type="date" value={form.date} onChange={handleChange} required />
                                <FormInput
                                    label="Initial Payment (৳)"
                                    name="initialPayment"
                                    type="number"
                                    min="0"
                                    value={form.initialPayment}
                                    onChange={handleChange}
                                />
                                <FormSelect
                                    label="Payment Method"
                                    name="paymentMethod"
                                    value={form.paymentMethod}
                                    onChange={handleChange}
                                >
                                    <option value="Cash">Cash</option>
                                    <option value="Card">Card</option>
                                    <option value="Bank Transfer">Bank Transfer</option>
                                    <option value="Mobile Banking">Mobile Banking</option>
                                </FormSelect>
                            </div>
                        </section>

                        {/* Income Items */}
                        <section className="bg-gray-light rounded-lg p-4 shadow-sm border border-gray">
                            <div className="flex items-center justify-between mb-2">
                                <h2 className="text-lg font-semibold text-navy">Income Items</h2>
                                <Button type="button" variant="primary" className="flex items-center gap-2" onClick={addIncomeItem} title="Add Item">
                                    <MdAdd className="text-lg" /> Add Item
                                </Button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm">
                                    <thead>
                                        <tr className="text-navy bg-gray-light border-b">
                                            <th className="p-2 text-left font-semibold">Item Name</th>
                                            <th className="p-2 text-left font-semibold">Category</th>
                                            <th className="p-2 text-left font-semibold">Unit</th>
                                            <th className="p-2 text-left font-semibold">Unit Price</th>
                                            <th className="p-2 text-left font-semibold">Total Price</th>
                                            <th className="p-2 text-left font-semibold">Remarks</th>
                                            <th className="p-2"></th>
                                            <th className="p-2"></th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {form.incomeItems.map((item, idx) => (
                                            <tr key={idx} className="border-b last:border-0">
                                                <td className="p-2">
                                                    {typeof item.category === "string" && item.category.trim().toLowerCase() === "diagnostic test fee".toLowerCase() ? (
                                                        <LabTestSelect
                                                            value={item.labTestId || ""}
                                                            onChange={labTestId => handleLabTestSelect(idx, labTestId)}
                                                        />
                                                    ) : (
                                                        <FormInput name="itemName" value={item.itemName} onChange={e => handleIncomeItemChange(idx, e)} required className="min-w-[120px]" disabled={item.category && item.category.trim().toLowerCase() === "medicine cost".toLowerCase() || !!item.medicines?.length} />
                                                    )}
                                                </td>
                                                <td className="p-2">
                                                    <FormSelect name="category" value={item.category} onChange={e => handleIncomeItemChange(idx, e)} required className="min-w-[120px]">
                                                        <option value="">Select</option>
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
                                                    </FormSelect>
                                                </td>
                                                <td className="p-2">
                                                    <FormInput name="unit" type="number" min="1" value={item.unit} onChange={e => handleIncomeItemChange(idx, e)} required className="min-w-[60px]" disabled={item.category && item.category.trim().toLowerCase() === "medicine cost".toLowerCase()} />
                                                </td>
                                                <td className="p-2">
                                                    <FormInput name="unitPrice" type="number" min="0" value={item.unitPrice} onChange={e => handleIncomeItemChange(idx, e)} required className="min-w-[80px]" />
                                                </td>
                                                <td className="p-2">
                                                    <span className="block min-w-[80px]">{Number(item.totalPrice).toFixed(2)}</span>
                                                </td>
                                                <td className="p-2">
                                                    <FormInput name="remarks" value={item.remarks} onChange={e => handleIncomeItemChange(idx, e)} className="min-w-[120px]" />
                                                </td>
                                                <td className="p-2">
                                                    <div className="flex items-center gap-2 justify-center">
                                                        {item.category === "Medicine Cost" && (
                                                            <Button type="button" variant="success" className="flex items-center gap-2" onClick={() => openMedModal(idx)}>
                                                                <FaPills className="text-lg" /> Select Medicines
                                                            </Button>
                                                        )}
                                                        <Button type="button" variant="danger" className="flex items-center justify-center" onClick={() => removeIncomeItem(idx)} disabled={form.incomeItems.length === 1} title="Remove Item">
                                                            <MdRemoveCircle className="text-lg" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div className="flex justify-end mt-4">
                                <div className="text-lg font-bold text-navy">Grand Total: <span className="ml-2">{grandTotal.toFixed(2)}</span></div>
                            </div>
                        </section>

                        {/* ...removed Medicines Section for Medicine Cost items... */}

                        {/* Actions */}
                        <div className="flex flex-col md:flex-row justify-end gap-3 mt-6">
                            <Button type="button" variant="default" className="flex items-center gap-2" onClick={() => navigate(-1)}>
                                <MdArrowBack className="text-lg" /> Cancel
                            </Button>
                            <Button type="submit" variant="primary" className="flex items-center gap-2" loading={loading}>
                                <MdSave className="text-lg" /> {isEdit ? "Update" : "Create"} Invoice
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* Medicines Modal */}
                <Modal
                    open={showMedModal}
                    title={<span className="flex items-center gap-2"><FaPills /> Select Medicines</span>}
                    onClose={() => setShowMedModal(false)}
                    actions={[
                        <Button key="cancel" variant="default" className="flex items-center gap-2" onClick={() => setShowMedModal(false)}>
                            <MdCancel className="text-lg" /> Cancel
                        </Button>,
                        <Button key="save" variant="success" className="flex items-center gap-2" onClick={saveMedSelection}>
                            <MdSave className="text-lg" /> Save
                        </Button>,
                    ]}
                    width="700px"
                >
                    {medModalError && (
                        <div className="text-error text-center mb-2">{medModalError}</div>
                    )}


                    <div className="space-y-2">
                        {medSelection.map((med, idx) => {
                            const medObj = medicines.find(m => m._id === med.id);

                            // Filter out expired and zero stock medicines
                            const availableMedicines = medicines.filter(m => {
                                const isNotExpired = !m.expiryDate || new Date(m.expiryDate) >= new Date();
                                const hasStock = Number(m.quantity) > 0;
                                return isNotExpired && hasStock;
                            });

                            const options = availableMedicines.map(m => ({
                                value: m._id,
                                label: `${m.name} (Stock: ${m.quantity})`
                            }));

                            return (
                                <div
                                    key={idx}
                                    className="flex flex-col md:flex-row md:items-start gap-2 md:gap-4 w-full"
                                >
                                    {/* Live search select */}
                                    <div className="w-full md:w-[260px]">
                                        <Select
                                            options={options}
                                            value={options.find(opt => opt.value === med.id) || null}
                                            onChange={selected =>
                                                handleMedChange(idx, "id", selected ? selected.value : "")
                                            }
                                            placeholder="Select Medicine"
                                            isClearable
                                            required
                                        />
                                    </div>

                                    <FormInput
                                        type="number"
                                        min="1"
                                        max={medObj ? medObj.quantity : undefined}
                                        value={med.quantity}
                                        onChange={e => {
                                            const val = Number(e.target.value);
                                            if (medObj && val > medObj.quantity) {
                                                alert(
                                                    `Requested quantity (${val}) exceeds available stock (${medObj.quantity}) for ${medObj.name}`
                                                );
                                            }
                                            handleMedChange(idx, "quantity", e.target.value);
                                        }}
                                        required
                                        className="w-full md:w-[120px]"
                                    />

                                    {/* Medicine details */}
                                    <div className="flex flex-col text-xs text-gray-dark bg-gray-100 rounded p-2 min-w-[200px] max-w-xs">
                                        {medObj ? (
                                            <>
                                                <span>
                                                    <b>Name:</b> {medObj.name}
                                                </span>
                                                <span>
                                                    <b>Sale Price:</b> {medObj.salePrice}
                                                </span>
                                                <span>
                                                    <b>Quantity:</b> {medObj.quantity}
                                                </span>
                                                <span>
                                                    <b>Batch No:</b> {medObj.batchNo}
                                                </span>
                                                {medObj.expiryDate && (
                                                    <span>
                                                        <b>Expiry Date:</b> {medObj.expiryDate.slice(0, 10)}
                                                    </span>
                                                )}
                                            </>
                                        ) : (
                                            <span className="italic text-gray-400">
                                                No medicine selected
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>



                </Modal>
            </div>
        </div>
    );
};

export default InvoiceForm;
