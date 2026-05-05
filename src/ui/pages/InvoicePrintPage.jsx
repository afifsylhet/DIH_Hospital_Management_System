

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "../axiosConfig";
import rtmlogo from '../assets/rtmlogo.png';
import PrintButton from '../components/PrintButton';
import { formatDate } from '../utils/dateUtils';

function numberToWords(num) {
    if (!num) return "";
    const a = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
    const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
    if (num < 20) return a[num];
    if (num < 100) return b[Math.floor(num / 10)] + (num % 10 ? " " + a[num % 10] : "");
    if (num < 1000) return a[Math.floor(num / 100)] + " Hundred" + (num % 100 ? " " + numberToWords(num % 100) : "");
    if (num < 100000) return numberToWords(Math.floor(num / 1000)) + " Thousand" + (num % 1000 ? " " + numberToWords(num % 1000) : "");
    return num;
}

const InvoicePrintPage = () => {
    const { id } = useParams();
    const [invoice, setInvoice] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchInvoice = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/invoices/${id}`);
                setInvoice(res.data);
            } catch {
                setInvoice(null);
            } finally {
                setLoading(false);
            }
        };
        fetchInvoice();
    }, [id]);

    if (loading) return <div className="text-center py-10">Loading...</div>;
    if (!invoice) return <div className="text-center py-10 text-error">Invoice not found.</div>;

    const grandTotal = invoice.grandTotal || invoice.incomeItems?.reduce((sum, item) => sum + (Number(item.totalPrice) || 0), 0);
    const totalPaid = invoice.totalPaid || 0;
    const takaInWords = numberToWords(Math.floor(totalPaid)) + " Taka Only";

    return (
        <div className="bg-white min-h-screen flex flex-col items-center py-2 px-1">
            <style>{`
                @media print {
                    html, body { 
                        background: #fff !important; 
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                        color-adjust: exact !important;
                    }
                    .print\\:hidden { display: none !important; }
                    .navbar, .footer { display: none !important; }
                    .no-break { page-break-inside: avoid !important; }
                    @page { 
                        size: A4; 
                        margin: 8mm 4mm 4mm 4mm; 
                    }
                }
                
                /* Ensure content is visible for PDF generation */
                .invoice-container {
                    width: 100%;
                    max-width: 700px;
                    margin: 0 auto;
                    background: white;
                }
            `}</style>
            {/* Heading */}
            <br />
            <br />
            <div className="flex items-center justify-center gap-4 mb-1">
                {/* Logo Container */}
                <div className="flex-shrink-0">
                    <img src={rtmlogo} alt="RTM Logo" className="h-16 w-16 object-contain" />
                </div>

                {/* Text Container */}
                <div className="text-center">
                    <div className="text-base font-bold text-navy uppercase tracking-wide">DR. IRSHAD ALI HOSPITAL</div>
                    <div className="text-xs text-gray-dark">Mohammadpur, Isamati, Zakigonj, Sylhet</div>
                    <div className="text-xs text-gray-dark">Cell Phone: +880 1341-930284</div>
                </div>
            </div>
            <hr />
            <br />
            <div className="invoice-container no-break">
                {/* Invoice Meta */}
                <div className="flex flex-wrap justify-between mb-1 text-xs">
                    <div><span className="font-semibold">Invoice No:</span> {invoice.invoiceNo}</div>
                    <div><span className="font-semibold">Date:</span> {formatDate(invoice.date)}</div>
                    <div><span className="font-semibold">Created By:</span> {invoice.userName || "-"}</div>
                </div>
                <div className="flex flex-wrap justify-between mb-1 text-xs print:text-xs">
                    <div><span className="font-semibold">Patient Name:</span> {invoice.patient}</div>
                    <div><span className="font-semibold">Phone:</span> {invoice.patientPhone}</div>
                </div>
                <br />
                {/* Items Table */}
                <table className="w-full border border-gray-300 mb-1 text-xs print:text-xs">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="border border-gray-300 p-1 w-8">SL</th>
                            <th className="border border-gray-300 p-1">Item Name</th>
                            <th className="border border-gray-300 p-1">Category</th>
                            <th className="border border-gray-300 p-1">Unit</th>
                            <th className="border border-gray-300 p-1">Unit Price</th>
                            <th className="border border-gray-300 p-1">Total Price</th>
                            <th className="border border-gray-300 p-1">Remarks</th>
                        </tr>
                    </thead>
                    <tbody>
                        {invoice.incomeItems.map((item, idx) => (
                            <tr key={idx}>
                                <td className="border border-gray-300 p-1 text-center">{idx + 1}</td>
                                <td className="border border-gray-300 p-1">{item.itemName}</td>
                                <td className="border border-gray-300 p-1">{item.category || "-"}</td>
                                <td className="border border-gray-300 p-1 text-center">{item.unit}</td>
                                <td className="border border-gray-300 p-1 text-right">{Number(item.unitPrice).toFixed(2)}</td>
                                <td className="border border-gray-300 p-1 text-right">{Number(item.totalPrice).toFixed(2)}</td>
                                <td className="border border-gray-300 p-1">{item.remarks || ""}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Calculation Summary */}
                <div className="flex flex-col items-end mb-3">
                    <div className="w-64 border border-gray-300 text-xs">
                        <div className="flex justify-between p-2 border-b border-gray-300 bg-gray-50">
                            <span className="font-semibold">Grand Total:</span>
                            <span className="font-semibold">৳{Number(invoice.grandTotal || 0).toFixed(2)}</span>
                        </div>
                        {invoice.discount > 0 && (
                            <div className="flex justify-between p-2 border-b border-gray-300">
                                <span className="font-semibold text-orange-600">Discount:</span>
                                <span className="font-semibold text-orange-600">- ৳{Number(invoice.discount).toFixed(2)}</span>
                            </div>
                        )}
                        <div className="flex justify-between p-2 bg-green-50">
                            <span className="font-bold">Payable Amount:</span>
                            <span className="font-bold">৳{Number(invoice.payableAmount !== undefined ? invoice.payableAmount : invoice.grandTotal).toFixed(2)}</span>
                        </div>
                    </div>
                </div>
                <br />

                {/* Payment History */}
                {invoice.payments && invoice.payments.length > 0 && (
                    <div className="mb-4">
                        <div className="font-semibold text-sm mb-2">Payment History:</div>
                        <table className="w-full border border-gray-300 mb-2 text-xs">
                            <thead>
                                <tr className="bg-gray-100">
                                    <th className="border border-gray-300 p-1">Date</th>
                                    <th className="border border-gray-300 p-1">Amount Paid</th>
                                    <th className="border border-gray-300 p-1">Collector</th>
                                    <th className="border border-gray-300 p-1">Method</th>
                                    <th className="border border-gray-300 p-1">Remarks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.payments.map((payment, idx) => (
                                    <tr key={idx}>
                                        <td className="border border-gray-300 p-1">{formatDate(payment.collectionDate)}</td>
                                        <td className="border border-gray-300 p-1 text-right font-semibold">৳{Number(payment.amountPaid).toFixed(2)}</td>
                                        <td className="border border-gray-300 p-1">{payment.collectorName}</td>
                                        <td className="border border-gray-300 p-1">{payment.paymentMethod || 'Cash'}</td>
                                        <td className="border border-gray-300 p-1">{payment.remarks || '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Payment Summary */}
                        <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                            <div className="border border-gray-300 p-2">
                                <div className="font-semibold">Payable Amount</div>
                                <div className="text-base font-bold">৳{Number(invoice.payableAmount !== undefined ? invoice.payableAmount : invoice.grandTotal).toFixed(2)}</div>
                            </div>
                            <div className="border border-gray-300 p-2">
                                <div className="font-semibold">Total Paid</div>
                                <div className="text-base font-bold text-green-600">৳{Number(invoice.totalPaid || 0).toFixed(2)}</div>
                            </div>
                            <div className="border border-gray-300 p-2">
                                <div className="font-semibold">Balance Due</div>
                                <div className="text-base font-bold text-red-600">৳{Number(invoice.balance !== undefined ? invoice.balance : invoice.grandTotal).toFixed(2)}</div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Total Paid & Words */}
                <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-1 gap-2">
                    <div className="text-xs font-bold text-navy">
                        Total Paid: <span className="ml-2">{Number(invoice.totalPaid || 0).toFixed(2)}</span>
                    </div>
                    <div className="text-xs font-semibold text-gray-dark">
                        In Words: <span className="ml-2">{takaInWords}</span>
                    </div>
                </div>
                <br />
                {/* Footer: Signatures */}
                <div className="flex justify-between mt-4 mb-1 print:print-sign">
                    <div className="flex flex-col items-center w-1/3">
                        <div className="border-t border-gray-400 w-full mb-1"></div>
                        <span className="text-xs">Customer Signature</span>
                    </div>
                    <div className="flex flex-col items-center w-1/3"></div>
                    <div className="flex flex-col items-center w-1/3">
                        <div className="border-t border-gray-400 w-full mb-1"></div>
                        <span className="text-xs">Authorized Signature</span>
                    </div>
                </div>
            </div>
            {/* Print Buttons (screen only) */}
            <div className="mt-4 flex gap-3 justify-end print:hidden w-full max-w-[700px]">
                <PrintButton
                    variant="print"
                    pageSize="A4"
                />
                <PrintButton
                    variant="pdf"
                    filename={`invoice-${invoice.invoiceNo || 'document'}.pdf`}
                    pageSize="A4"
                />
            </div>
        </div>
    );
};

export default InvoicePrintPage;
