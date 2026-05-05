import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Modal from "../components/ui/Modal";
import FormInput from "../components/ui/FormInput";
import FormSelect from "../components/ui/FormSelect";
import { useUser } from "../components/UserContext";
import { formatDate, formatDateTime } from '../utils/dateUtils';

const InvoiceDetailPage = () => {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [discount, setDiscount] = useState(0);
    const [paymentForm, setPaymentForm] = useState({
        amountPaid: "",
        paymentMethod: "Cash",
        remarks: ""
    });
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentError, setPaymentError] = useState("");
    const navigate = useNavigate();
    const { user } = useUser();

    useEffect(() => {
        const fetchInvoice = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/invoices/${id}`);
                setInvoice(res.data);
                setDiscount(res.data.discount || 0);
            } catch (err) {
                setError(err.response?.data?.message || "Failed to fetch invoice.");
            } finally {
                setLoading(false);
            }
        };
        fetchInvoice();
    }, [id]);

    const handleDiscountUpdate = async () => {
        if (discount < 0) {
            alert('Discount cannot be negative');
            return;
        }
        if (discount > invoice.grandTotal) {
            alert('Discount cannot exceed grand total');
            return;
        }

        try {
            const res = await axios.post(`/api/invoices/${id}/discount`, { discount });
            setInvoice(res.data);
            alert('Discount updated successfully! Income records have been adjusted proportionally.');
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update discount');
        }
    };

    const handlePaymentSubmit = async (e) => {
        e.preventDefault();
        setPaymentError("");

        if (!paymentForm.amountPaid || Number(paymentForm.amountPaid) <= 0) {
            setPaymentError("Please enter a valid payment amount");
            return;
        }

        const remainingBalance = invoice.balance || invoice.grandTotal;
        if (Number(paymentForm.amountPaid) > remainingBalance) {
            setPaymentError(`Payment amount cannot exceed remaining balance of ৳${remainingBalance.toFixed(2)}`);
            return;
        }

        setPaymentLoading(true);
        try {
            const res = await axios.post(`/api/invoices/${id}/payment`, {
                ...paymentForm,
                userName: user?.name,
                collectorName: user?.name
            });
            setInvoice(res.data);
            setShowPaymentModal(false);
            setPaymentForm({ amountPaid: "", paymentMethod: "Cash", remarks: "" });
        } catch (err) {
            setPaymentError(err.response?.data?.message || "Failed to add payment");
        } finally {
            setPaymentLoading(false);
        }
    };

    if (loading) return <div className="text-center py-10 text-gray-dark">Loading...</div>;
    if (error) return <div className="text-error text-center py-10">{error}</div>;
    if (!invoice) return null;

    return (
        <div className="min-h-screen bg-gray-light py-8 px-2">
            <div className="max-w-3xl mx-auto">
                <Card>
                    <div className="flex justify-between items-center mb-6 print:hidden">
                        <h1 className="text-2xl font-bold text-navy">Invoice Details</h1>
                        <div className="flex gap-2">
                            <Button variant="default" onClick={() => navigate(-1)}>Back</Button>
                            <Button variant="primary" onClick={() => navigate(`/invoices/${id}/print`)}>Print</Button>
                        </div>
                    </div>
                    <div className="mb-4 flex flex-col md:flex-row md:justify-between md:items-center">
                        <div>
                            <div className="font-semibold text-navy">Invoice No:</div>
                            <div className="text-gray-dark">{invoice.invoiceNo}</div>
                        </div>
                        <div>
                            <div className="font-semibold text-navy">Date:</div>
                            <div className="text-gray-dark">{formatDate(invoice.date)}</div>
                        </div>
                        {invoice.userName && (
                            <div>
                                <div className="font-semibold text-navy">Created By:</div>
                                <div className="text-gray-dark">{invoice.userName}</div>
                            </div>
                        )}
                    </div>
                    <div className="mb-4 flex flex-col md:flex-row md:gap-8">
                        <div>
                            <div className="font-semibold text-navy">Patient Name:</div>
                            <div className="text-gray-dark">{invoice.patient}</div>
                        </div>
                        <div>
                            <div className="font-semibold text-navy">Phone:</div>
                            <div className="text-gray-dark">{invoice.patientPhone}</div>
                        </div>
                    </div>
                    <div className="mb-6">
                        <div className="font-semibold text-navy mb-2">Income Items:</div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm border">
                                <thead>
                                    <tr className="bg-gray-light text-navy">
                                        <th className="p-2 border">Item Name</th>
                                        <th className="p-2 border">Category</th>
                                        <th className="p-2 border">Unit</th>
                                        <th className="p-2 border">Unit Price</th>
                                        <th className="p-2 border">Total Price</th>
                                        <th className="p-2 border">Remarks</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {invoice.incomeItems.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="p-2 border">{item.itemName}</td>
                                            <td className="p-2 border">{item.category}</td>
                                            <td className="p-2 border">{item.unit}</td>
                                            <td className="p-2 border">{Number(item.unitPrice).toFixed(2)}</td>
                                            <td className="p-2 border">{Number(item.totalPrice).toFixed(2)}</td>
                                            <td className="p-2 border">{item.remarks}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Calculation Summary */}
                        <div className="mt-4 bg-gray-50 p-4 rounded border border-gray-300">
                            <div className="flex justify-between items-center mb-2 pb-2">
                                <span className="text-md font-semibold text-navy">Grand Total:</span>
                                <span className="text-md font-semibold text-navy">
                                    ৳{invoice.grandTotal.toFixed(2)}
                                </span>
                            </div>
                            <div className="flex justify-between items-center mb-2 pb-2 border-b border-gray-300">
                                <span className="text-md font-semibold text-orange-600">Discount:</span>
                                <div className="flex items-center gap-2">
                                    <span className="text-orange-600">৳</span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={discount}
                                        onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                                        className="w-32 px-2 py-1 border border-gray-300 rounded text-right"
                                        placeholder="0.00"
                                    />
                                    <button
                                        onClick={handleDiscountUpdate}
                                        className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-medium"
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                            <div className="flex justify-between items-center pt-2 mb-2">
                                <span className="text-lg font-bold text-green-600">Payable Amount:</span>
                                <span className="text-lg font-bold text-green-600">
                                    ৳{((invoice.payableAmount !== undefined ? invoice.payableAmount : invoice.grandTotal)).toFixed(2)}
                                </span>
                            </div>
                            <div className="text-sm text-gray-600 italic text-right">
                                In Words: {invoice.priceInWords}
                            </div>
                        </div>
                    </div>

                    {/* Payment History Section */}
                    <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
                        <div className="flex justify-between items-center mb-3">
                            <h3 className="text-lg font-semibold text-navy">Payment History</h3>
                            {(invoice.balance === undefined || invoice.balance > 0) && (
                                <Button variant="success" onClick={() => setShowPaymentModal(true)} className="print:hidden">
                                    Add Payment
                                </Button>
                            )}
                        </div>

                        {invoice.payments && invoice.payments.length > 0 ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full text-sm border bg-white">
                                    <thead>
                                        <tr className="bg-gray-100 text-navy">
                                            <th className="p-2 border text-left">Date</th>
                                            <th className="p-2 border text-left">Amount Paid</th>
                                            <th className="p-2 border text-left">Collector</th>
                                            <th className="p-2 border text-left">Method</th>
                                            <th className="p-2 border text-left">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {invoice.payments.map((payment, idx) => (
                                            <tr key={idx} className="border-b">
                                                <td className="p-2 border">{formatDateTime(payment.collectionDate)}</td>
                                                <td className="p-2 border font-semibold text-green">৳{Number(payment.amountPaid).toFixed(2)}</td>
                                                <td className="p-2 border">{payment.collectorName}</td>
                                                <td className="p-2 border">{payment.paymentMethod || 'Cash'}</td>
                                                <td className="p-2 border">{payment.remarks || '-'}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="text-gray-600 text-center py-3">No payments recorded yet</div>
                        )}

                        {/* Payment Summary */}
                        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="p-3 bg-white rounded border">
                                <div className="text-sm text-gray-600">Payable Amount</div>
                                <div className="text-xl font-bold text-navy">
                                    ৳{(invoice.payableAmount !== undefined ? invoice.payableAmount : invoice.grandTotal).toFixed(2)}
                                </div>
                            </div>
                            <div className="p-3 bg-white rounded border">
                                <div className="text-sm text-gray-600">Total Paid</div>
                                <div className="text-xl font-bold text-green">৳{Number(invoice.totalPaid || 0).toFixed(2)}</div>
                            </div>
                            <div className="p-3 bg-white rounded border">
                                <div className="text-sm text-gray-600">Balance Due</div>
                                <div className="text-xl font-bold text-red-600">
                                    ৳{Number(invoice.balance !== undefined ? invoice.balance : (invoice.grandTotal - (invoice.totalPaid || 0))).toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                </Card>

                {/* Add Payment Modal */}
                <Modal
                    open={showPaymentModal}
                    title="Add Payment"
                    onClose={() => {
                        setShowPaymentModal(false);
                        setPaymentForm({ amountPaid: "", paymentMethod: "Cash", remarks: "" });
                        setPaymentError("");
                    }}
                    actions={[
                        <Button
                            key="cancel"
                            variant="default"
                            onClick={() => {
                                setShowPaymentModal(false);
                                setPaymentForm({ amountPaid: "", paymentMethod: "Cash", remarks: "" });
                                setPaymentError("");
                            }}
                        >
                            Cancel
                        </Button>,
                        <Button
                            key="submit"
                            variant="success"
                            onClick={handlePaymentSubmit}
                            loading={paymentLoading}
                        >
                            Add Payment
                        </Button>
                    ]}
                >
                    {paymentError && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
                            {paymentError}
                        </div>
                    )}

                    <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded">
                        <div className="font-semibold">Remaining Balance: ৳{Number(invoice?.balance !== undefined ? invoice.balance : invoice?.grandTotal || 0).toFixed(2)}</div>
                    </div>

                    <form onSubmit={handlePaymentSubmit} className="space-y-4">
                        <FormInput
                            label="Amount to Pay (৳)"
                            type="number"
                            min="0"
                            step="0.01"
                            value={paymentForm.amountPaid}
                            onChange={(e) => setPaymentForm({ ...paymentForm, amountPaid: e.target.value })}
                            required
                        />

                        <FormSelect
                            label="Payment Method"
                            value={paymentForm.paymentMethod}
                            onChange={(e) => setPaymentForm({ ...paymentForm, paymentMethod: e.target.value })}
                            required
                        >
                            <option value="Cash">Cash</option>
                            <option value="Card">Card</option>
                            <option value="Bank Transfer">Bank Transfer</option>
                            <option value="Mobile Banking">Mobile Banking</option>
                        </FormSelect>

                        <FormInput
                            label="Remarks (Optional)"
                            value={paymentForm.remarks}
                            onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                        />

                        <div className="text-sm text-gray-600">
                            <strong>Collector:</strong> {user?.name}
                        </div>
                    </form>
                </Modal>
            </div>
        </div>
    );
};

export default InvoiceDetailPage;
