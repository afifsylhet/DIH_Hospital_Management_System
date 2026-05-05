// Utility to convert invoice data to CSV and trigger download
import { formatDateTime } from '../utils/dateUtils';

export function downloadInvoicesCSV(invoices) {
    if (!invoices || invoices.length === 0) return;
    const columns = [
        { key: "_id", label: "ID" },
        { key: "invoiceNo", label: "Invoice No" },
        { key: "patient", label: "Patient Name" },
        { key: "patientPhone", label: "Patient Phone" },
        { key: "grandTotal", label: "Grand Total" },
        { key: "date", label: "Date" },
        { key: "userName", label: "User Name" },
        { key: "createdAt", label: "Created At" },
    ];
    const header = columns.map(col => col.label).join(",");
    const rows = invoices.map(inv =>
        columns.map(col => {
            let val = inv[col.key];
            if (col.key === "createdAt" && val) {
                val = formatDateTime(val);
            }
            if (typeof val === "string") {
                val = val.replace(/"/g, '""');
                if (val.includes(",") || val.includes("\n")) val = `"${val}"`;
            }
            return val ?? "";
        }).join(",")
    );
    const csvContent = [header, ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `invoices_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
