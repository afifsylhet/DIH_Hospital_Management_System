import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "../axiosConfig";
import rtmlogo from '../assets/rtmlogo.png';
import PrintButton from '../components/PrintButton';
import { formatDate, formatDateTime } from '../utils/dateUtils';

const DebitVoucherPrintPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [voucher, setVoucher] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVoucher = async () => {
            setLoading(true);
            try {
                const res = await axios.get(`/api/expenses/${id}`);
                setVoucher(res.data);
            } catch {
                setVoucher(null);
            } finally {
                setLoading(false);
            }
        };
        fetchVoucher();
    }, [id]);

    if (loading) return <div className="text-center py-10">Loading...</div>;
    if (!voucher) return <div className="text-center py-10 text-error">Debit Voucher not found.</div>;

    const formattedDate = formatDate(voucher.date);
    const formattedAmount = Number(voucher.amount).toFixed(2);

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
                        margin: 15mm 10mm 10mm 10mm; 
                    }
                }
                
                /* Ensure content is visible for PDF generation */
                .voucher-container {
                    width: 100%;
                    max-width: 700px;
                    margin: 0 auto;
                    background: white;
                }
            `}</style>

            {/* Header */}
            <br />
            <br />
            <div className="flex items-center justify-center gap-4 mb-2">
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

            <hr className="w-full max-w-[700px] mb-2" />

            <div className="voucher-container no-break">
                {/* Voucher Title */}
                <div className="text-center mb-4">
                    <h2 className="text-lg font-bold text-navy uppercase tracking-wide">DEBIT VOUCHER</h2>
                </div>

                {/* Voucher Details Table */}
                <table className="w-full border border-gray-300 mb-6 text-sm print:text-xs bg-white">
                    <tbody>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50 w-1/4">Voucher No:</td>
                            <td className="border border-gray-300 p-3 w-1/4">{voucher.voucherNo}</td>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50 w-1/4">Date:</td>
                            <td className="border border-gray-300 p-3 w-1/4">{formattedDate}</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Paid To:</td>
                            <td className="border border-gray-300 p-3" colSpan="3">{voucher.paidTo}</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Phone Number:</td>
                            <td className="border border-gray-300 p-3">{voucher.phoneNumber}</td>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Category:</td>
                            <td className="border border-gray-300 p-3">{voucher.category}</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Address:</td>
                            <td className="border border-gray-300 p-3" colSpan="3">{voucher.address}</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Amount (৳):</td>
                            <td className="border border-gray-300 p-3 font-bold text-lg">৳{formattedAmount}</td>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Created By:</td>
                            <td className="border border-gray-300 p-3">{voucher.userName}</td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Amount in Words:</td>
                            <td className="border border-gray-300 p-3 font-medium capitalize" colSpan="3">
                                {voucher.amountInWords || "Not specified"}
                            </td>
                        </tr>
                        <tr>
                            <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Purpose/Details:</td>
                            <td className="border border-gray-300 p-3" colSpan="3">{voucher.details}</td>
                        </tr>
                        {voucher.remarks && (
                            <tr>
                                <td className="border border-gray-300 p-3 font-semibold bg-gray-50">Remarks:</td>
                                <td className="border border-gray-300 p-3" colSpan="3">{voucher.remarks}</td>
                            </tr>
                        )}
                    </tbody>
                </table>

                {/* Authorization Section */}
                <div className="mt-8 mb-4">
                    <div className="grid grid-cols-3 gap-8 text-center">
                        <div className="flex flex-col items-center">
                            <div className="border-t-2 border-gray-600 w-full mb-2 mt-12"></div>
                            <span className="text-sm font-medium">Prepared By</span>
                            <span className="text-xs text-gray-600 mt-1">{voucher.userName}</span>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="border-t-2 border-gray-600 w-full mb-2 mt-12"></div>
                            <span className="text-sm font-medium">Verified By</span>
                            <span className="text-xs text-gray-600 mt-1">Accounts Department</span>
                        </div>

                        <div className="flex flex-col items-center">
                            <div className="border-t-2 border-gray-600 w-full mb-2 mt-12"></div>
                            <span className="text-sm font-medium">Authorized By</span>
                            <span className="text-xs text-gray-600 mt-1">Management</span>
                        </div>
                    </div>
                </div>

                {/* Received Section */}
                <div className="mt-8 mb-4 p-3 border-2 border-gray-300 bg-gray-50">
                    <div className="flex justify-between items-center">
                        <div className="flex-1">
                            <span className="font-semibold">Received ৳{formattedAmount} ({voucher.amountInWords || "Amount in words"})</span>
                        </div>
                    </div>
                    <div className="mt-4 flex justify-between">
                        <div className="flex flex-col items-center w-1/2">
                            <div className="border-t-2 border-gray-600 w-3/4 mb-2 mt-8"></div>
                            <span className="text-sm font-medium">Receiver's Signature</span>
                            <span className="text-xs text-gray-600 mt-1">{voucher.paidTo}</span>
                        </div>
                        <div className="flex flex-col items-center w-1/2">
                            <div className="border-t-2 border-gray-600 w-3/4 mb-2 mt-8"></div>
                            <span className="text-sm font-medium">Date</span>
                            <span className="text-xs text-gray-600 mt-1">___________</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-xs text-gray-500 mt-4">
                    <p>This is a computer generated debit voucher.</p>
                    <p>Generated on: {formatDateTime(new Date())}</p>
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
                    filename={`debit-voucher-${voucher.voucherNo || 'document'}.pdf`}
                    pageSize="A4"
                />
            </div>
        </div>
    );
};

export default DebitVoucherPrintPage;