// Utility to convert patient data to CSV and trigger download
import { formatDateTime } from '../utils/dateUtils';

export function downloadPatientsCSV(patients) {
    if (!patients || patients.length === 0) return;
    const columns = [
        { key: "_id", label: "ID" },
        { key: "name", label: "Name" },
        { key: "age", label: "Age" },
        { key: "gender", label: "Gender" },
        { key: "phone", label: "Phone" },
        { key: "email", label: "Email" },
        { key: "type", label: "Type" },
        { key: "admissionDate", label: "Admission Date" },
        { key: "dischargeDate", label: "Discharge Date" },
        { key: "address", label: "Address" },
        { key: "userName", label: "User Name" },
        { key: "userId", label: "User ID" },
        { key: "createdAt", label: "Created At" },
    ];
    const header = columns.map(col => col.label).join(",");
    const rows = patients.map(p =>
        columns.map(col => {
            let val = p[col.key];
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
    link.download = `patients_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
