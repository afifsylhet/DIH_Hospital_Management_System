import { useState, useEffect, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import autoTable from "jspdf-autotable";
import axios from "../axiosConfig";
import { Bar, Pie } from "react-chartjs-2";
import { formatDateTime } from '../utils/dateUtils';
import {
    Chart as ChartJS,
    Title,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
} from "chart.js";

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ArcElement);

const COLORS = {
    navy: "#1e3a8a",
    grayLight: "#e5e7eb",
    green: "#22c55e",
    red: "#ef4444",
    yellow: "#eab308",
    purple: "#a855f7",
    teal: "#14b8a6",
};

const ProfitAndLossPage = () => {
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [appliedDateFrom, setAppliedDateFrom] = useState("");
    const [appliedDateTo, setAppliedDateTo] = useState("");
    const [incomes, setIncomes] = useState([]);
    const [expenses, setExpenses] = useState([]);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [pdfMessage, setPdfMessage] = useState("");

    const incomeBarRef = useRef();
    const expenseBarRef = useRef();
    const pieRef = useRef();
    const summaryRef = useRef();

    useEffect(() => {
        axios.get("/api/incomes").then((res) => setIncomes(res.data));
        axios.get("/api/expenses").then((res) => setExpenses(res.data));
    }, []);

    // Apply filter function
    const handleApplyFilter = () => {
        setAppliedDateFrom(dateFrom);
        setAppliedDateTo(dateTo);
    };

    // Clear filter function
    const handleClearFilter = () => {
        setDateFrom("");
        setDateTo("");
        setAppliedDateFrom("");
        setAppliedDateTo("");
    };

    // Filter data based on applied dates
    const filterByDate = (items, dateField) => {
        // If no filter is applied, return all items
        if (!appliedDateFrom && !appliedDateTo) {
            return items;
        }

        return items.filter(item => {
            if (!item[dateField]) {
                return false; // Skip items without a date
            }

            // Parse the item date and normalize to just date (no time)
            const itemDate = new Date(item[dateField]);
            itemDate.setHours(0, 0, 0, 0);

            // Parse filter dates and normalize
            const from = appliedDateFrom ? new Date(appliedDateFrom) : null;
            if (from) from.setHours(0, 0, 0, 0);

            const to = appliedDateTo ? new Date(appliedDateTo) : null;
            if (to) to.setHours(23, 59, 59, 999); // End of day

            // Apply filtering logic
            if (from && to) {
                return itemDate >= from && itemDate <= to;
            } else if (from) {
                return itemDate >= from;
            } else if (to) {
                return itemDate <= to;
            }
            return true;
        });
    };

    const filteredIncomes = filterByDate(incomes, 'createdAt');
    const filteredExpenses = filterByDate(expenses, 'date');

    // --- Helper ---
    const formatCurrency = (val) => {
        if (isNaN(val)) return "No data";
        return `৳${Number(val).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    // Format currency for PDF (use Tk instead of ৳ symbol)
    const formatCurrencyPDF = (val) => {
        if (isNaN(val)) return "No data";
        return `Tk ${Number(val).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    // --- Derived values ---
    // Use adjustedAmount (price after discount) if available, otherwise use price
    const totalIncome = filteredIncomes.reduce((sum, inc) => {
        const amount = inc.adjustedAmount !== undefined ? Number(inc.adjustedAmount) : Number(inc.price);
        return sum + (amount || 0);
    }, 0);
    const totalExpense = filteredExpenses.reduce((sum, exp) => sum + (Number(exp.amount) || 0), 0);
    const netProfit = totalIncome - totalExpense;

    const incomeByCategory = filteredIncomes.reduce((acc, inc) => {
        const amount = inc.adjustedAmount !== undefined ? Number(inc.adjustedAmount) : Number(inc.price);
        acc[inc.category] = (acc[inc.category] || 0) + (amount || 0);
        return acc;
    }, {});

    const expenseByCategory = filteredExpenses.reduce((acc, exp) => {
        acc[exp.category] = (acc[exp.category] || 0) + (Number(exp.amount) || 0);
        return acc;
    }, {});

    const incomeBarData = {
        labels: Object.keys(incomeByCategory),
        datasets: [
            {
                label: "Income",
                data: Object.values(incomeByCategory),
                backgroundColor: COLORS.green,
            },
        ],
    };

    const expenseBarData = {
        labels: Object.keys(expenseByCategory),
        datasets: [
            {
                label: "Expenses",
                data: Object.values(expenseByCategory),
                backgroundColor: COLORS.red,
            },
        ],
    };

    const pieData = {
        labels: ["Income", "Expenses"],
        datasets: [
            {
                data: [totalIncome, totalExpense],
                backgroundColor: [COLORS.green, COLORS.red],
            },
        ],
    };

    // --- PDF handler ---


    const handleDownloadPDF = async () => {
        setPdfLoading(true);
        setPdfMessage("");
        try {
            const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
            const margin = 20;
            let y = margin;

            // --- Taller Modern Header ---
            doc.setFillColor(30, 58, 138);
            doc.rect(0, 0, 210, 35, "F");

            doc.setFontSize(16);
            doc.setTextColor(255, 255, 255);
            doc.text("DR. IRSHAD ALI HOSPITAL", margin, 14);
            doc.text("Mohammadpur, Isamati, Zakigonj, Sylhet", margin, 22);

            doc.setFontSize(12);
            doc.text("Profit & Loss Report", margin, 30);

            doc.setFontSize(9);
            doc.setTextColor(200, 200, 255);
            const dateRangeText = appliedDateFrom && appliedDateTo
                ? `${appliedDateFrom} to ${appliedDateTo}`
                : appliedDateFrom
                    ? `${appliedDateFrom} to All time`
                    : appliedDateTo
                        ? `All time to ${appliedDateTo}`
                        : "All time";
            doc.text(`Date Range: ${dateRangeText}`, 210 - margin, 14, { align: "right" });
            doc.text(`Generated: ${formatDateTime(new Date())}`, 210 - margin, 22, { align: "right" });

            y = 45;

            // --- Summary Cards ---
            doc.setFontSize(13);
            doc.setFillColor(34, 197, 94);
            doc.rect(margin, y, 55, 18, "F");
            doc.setFillColor(239, 68, 68);
            doc.rect(margin + 60, y, 55, 18, "F");
            doc.setFillColor(netProfit >= 0 ? 34 : 239, netProfit >= 0 ? 197 : 68, netProfit >= 0 ? 94 : 68);
            doc.rect(margin + 120, y, 55, 18, "F");

            doc.setFontSize(11);
            doc.setTextColor(255, 255, 255);
            doc.text("Total Income", margin + 3, y + 7);
            doc.text("Total Expenses", margin + 63, y + 7);
            doc.text("Net Profit", margin + 123, y + 7);

            doc.setFontSize(13);
            doc.text(formatCurrencyPDF(totalIncome), margin + 3, y + 15);
            doc.text(formatCurrencyPDF(totalExpense), margin + 63, y + 15);
            doc.text(formatCurrencyPDF(netProfit), margin + 123, y + 15);
            y += 30;

            // --- Charts ---
            const chartImages = {
                bars: [],
                pie: null
            };

            if (incomeBarRef.current?.toBase64Image) {
                chartImages.bars.push({ title: "Income by Category", img: incomeBarRef.current.toBase64Image() });
            }
            if (expenseBarRef.current?.toBase64Image) {
                chartImages.bars.push({ title: "Expenses by Category", img: expenseBarRef.current.toBase64Image() });
            }
            if (pieRef.current?.toBase64Image) {
                chartImages.pie = {
                    title: "Income vs Expenses",
                    img: pieRef.current.toBase64Image()
                };
            }

            // --- Page 1: Bar Charts ---
            for (const chart of chartImages.bars) {
                doc.setFontSize(12);
                doc.setTextColor(COLORS.navy);
                doc.text(chart.title, 105, y, { align: "center" });
                y += 6;

                const width = 140;
                const height = 80;
                const xCenter = (210 - width) / 2;
                if (y + height > 270) {
                    doc.addPage();
                    y = margin;
                }
                doc.addImage(chart.img, "PNG", xCenter, y, width, height);
                y += height + 15;
            }

            // --- Page 2: Pie Chart ---
            if (chartImages.pie) {
                doc.addPage();
                y = margin;

                doc.setFontSize(12);
                doc.setTextColor(COLORS.navy);
                doc.text(chartImages.pie.title, 105, y, { align: "center" });
                y += 10;

                const size = 70; // bigger pie chart
                const xCenter = (210 - size) / 2;
                doc.addImage(chartImages.pie.img, "PNG", xCenter, y, size, size);
                y += size + 12;
            }

            // --- Tables (on next available page) ---
            if (y > 200) {
                doc.addPage();
                y = margin;
            } else {
                y += 10;
            }

            // --- Income Table ---
            doc.setFontSize(13);
            doc.setTextColor(COLORS.navy);
            doc.text("Income by Category", margin, y);
            y += 6;
            const incomeRows = Object.keys(incomeByCategory).length
                ? Object.entries(incomeByCategory).map(([cat, amt]) => [cat, formatCurrencyPDF(amt)])
                : [["No data", "-"]];
            autoTable(doc, {
                startY: y,
                head: [["Category", "Amount (Tk)"]],
                body: incomeRows,
                theme: "grid",
                styles: { fillColor: [230, 239, 255], textColor: COLORS.navy, fontSize: 10 },
                headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: "bold" },
                alternateRowStyles: { fillColor: [245, 245, 255] },
                margin: { left: margin, right: margin },
            });
            y = doc.lastAutoTable.finalY + 12;

            // --- Expenses Table ---
            doc.setFontSize(13);
            doc.setTextColor(COLORS.navy);
            doc.text("Expenses by Category", margin, y);
            y += 6;
            const expenseRows = Object.keys(expenseByCategory).length
                ? Object.entries(expenseByCategory).map(([cat, amt]) => [cat, formatCurrencyPDF(amt)])
                : [["No data", "-"]];
            autoTable(doc, {
                startY: y,
                head: [["Category", "Amount (Tk)"]],
                body: expenseRows,
                theme: "grid",
                styles: { fillColor: [255, 230, 230], textColor: COLORS.navy, fontSize: 10 },
                headStyles: { fillColor: [239, 68, 68], textColor: 255, fontStyle: "bold" },
                alternateRowStyles: { fillColor: [255, 245, 245] },
                margin: { left: margin, right: margin },
            });

            // --- Modern Footer ---
            const pageCount = doc.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(9);
                doc.setTextColor(30, 58, 138);
                doc.text(`Page ${i} of ${pageCount}`, 210 - margin, 292, { align: "right" });
                doc.setFontSize(8);
                doc.setTextColor(120, 120, 120);
                doc.text("Generated from Hospital Management System by AFIF", margin, 292);
            }

            const fromStr = appliedDateFrom ? appliedDateFrom : "all";
            const toStr = appliedDateTo ? appliedDateTo : "all";
            doc.save(`profit-and-loss_${fromStr}_${toStr}.pdf`);
        } catch (err) {
            setPdfMessage("Failed to generate PDF. Please try again.");
            console.error("PDF generation error:", err);
        }
        setPdfLoading(false);
    };






    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold text-center text-navy mb-6">
                Profit and Loss Report
            </h1>

            {/* Date controls */}
            <div className="flex justify-center mb-6 gap-4 flex-wrap">
                <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="border border-gray-300 p-2 rounded focus:border-lightblue focus:outline-none"
                    placeholder="From Date"
                />
                <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="border border-gray-300 p-2 rounded focus:border-lightblue focus:outline-none"
                    placeholder="To Date"
                />
                <button
                    onClick={handleApplyFilter}
                    className="bg-lightblue text-white px-6 py-2 rounded hover:bg-lightblue-dark font-semibold"
                >
                    Apply Filter
                </button>
                <button
                    onClick={handleClearFilter}
                    className="bg-gray-400 text-white px-6 py-2 rounded hover:bg-gray-500 font-semibold"
                >
                    Clear
                </button>
                <button
                    onClick={handleDownloadPDF}
                    disabled={pdfLoading}
                    className={`bg-navy text-white px-6 py-2 rounded font-semibold ${pdfLoading ? "opacity-60" : "hover:bg-blue-900"
                        }`}
                >
                    {pdfLoading ? "Generating..." : "Download PDF"}
                </button>
            </div>

            {/* Active filter indicator */}
            {(appliedDateFrom || appliedDateTo) && (
                <div className="text-center mb-4">
                    <span className="inline-block bg-lightblue text-white px-4 py-2 rounded-full text-sm font-semibold">
                        📅 Filtered: {appliedDateFrom || 'All time'} to {appliedDateTo || 'All time'}
                    </span>
                </div>
            )}

            {pdfMessage && (
                <div className="text-center text-sm text-navy mb-2">{pdfMessage}</div>
            )}

            {/* Summary */}
            <div
                ref={summaryRef}
                className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"
            >
                <div className="p-4 bg-green-100 rounded shadow">
                    <h2 className="text-lg font-semibold">Total Income</h2>
                    <p className="text-2xl font-bold text-green-700">
                        {formatCurrency(totalIncome)}
                    </p>
                </div>
                <div className="p-4 bg-red-100 rounded shadow">
                    <h2 className="text-lg font-semibold">Total Expenses</h2>
                    <p className="text-2xl font-bold text-red-700">
                        {formatCurrency(totalExpense)}
                    </p>
                </div>
                <div
                    className={`p-4 rounded shadow ${netProfit >= 0 ? "bg-green-200" : "bg-red-200"
                        }`}
                >
                    <h2 className="text-lg font-semibold">Net Profit</h2>
                    <p
                        className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-800" : "text-red-800"
                            }`}
                    >
                        {formatCurrency(netProfit)}
                    </p>
                </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-white rounded shadow">
                    <h3 className="text-lg font-semibold mb-2">Income by Category</h3>
                    <Bar ref={incomeBarRef} data={incomeBarData} />
                </div>
                <div className="p-4 bg-white rounded shadow">
                    <h3 className="text-lg font-semibold mb-2">Expenses by Category</h3>
                    <Bar ref={expenseBarRef} data={expenseBarData} />
                </div>
                <div className="p-4 bg-white rounded shadow col-span-1 md:col-span-2 flex flex-col items-center justify-center">
                    <h3 className="text-lg font-semibold mb-2">Income vs Expenses</h3>
                    <div style={{ width: 400, height: 400 }} className="flex items-center justify-center">
                        <Pie ref={pieRef} data={pieData} options={{ maintainAspectRatio: false }} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfitAndLossPage;
