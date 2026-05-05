import React, { useState } from "react";
import { FaPrint, FaFilePdf } from "react-icons/fa";

/**
 * PrintButton Component
 * Provides print and PDF export functionality using Electron's native APIs
 * Falls back to window.print() in browser environment
 * 
 * @param {string} variant - 'print' or 'pdf'
 * @param {string} filename - Default filename for PDF export (e.g., "invoice-001.pdf")
 * @param {boolean} landscape - Print in landscape mode (default: false)
 * @param {string} pageSize - Page size: 'A4', 'Letter', etc. (default: 'A4')
 * @param {string} className - Additional CSS classes
 */
export default function PrintButton({
    variant = "print",  // 'print' or 'pdf'
    filename = "document.pdf",
    landscape = false,
    pageSize = "A4",
    className = ""
}) {
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");

    const isElectron = typeof window !== "undefined" && window.electronAPI !== undefined;

    const handlePrint = async () => {
        setLoading(true);
        setMessage("");

        try {
            if (isElectron && window.electronAPI.print) {
                console.log("🖨️ Using Electron native print dialog...");
                const result = await window.electronAPI.print({
                    landscape,
                    pageSize
                });

                if (result.success) {
                    console.log("✅ Print completed");
                } else {
                    console.error("❌ Print failed:", result.error);
                    setMessage(`Print failed: ${result.error}`);
                }
            } else {
                // Fallback to browser print
                console.log("🖨️ Using browser print dialog...");
                window.print();
            }
        } catch (err) {
            console.error("❌ Print error:", err);
            setMessage(`Print error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handlePDF = async () => {
        setLoading(true);
        setMessage("");

        try {
            if (isElectron && window.electronAPI.printToPDF) {
                console.log("📄 Generating PDF...");

                // Wait a moment for content to fully render (especially images)
                await new Promise(resolve => setTimeout(resolve, 500));

                const result = await window.electronAPI.printToPDF({
                    filename,
                    landscape,
                    pageSize
                });

                if (result.success) {
                    console.log("✅ PDF saved:", result.filePath);
                    setMessage(`PDF saved: ${result.filePath}`);
                    // Clear message after 5 seconds
                    setTimeout(() => setMessage(""), 5000);
                } else if (result.canceled) {
                    console.log("📄 PDF save canceled");
                } else {
                    console.error("❌ PDF failed:", result.error);
                    setMessage(`PDF generation failed: ${result.error}`);
                }
            } else {
                console.warn("⚠️ PDF generation only available in desktop app");
                setMessage("PDF export is only available in the desktop app");
                setTimeout(() => setMessage(""), 3000);
            }
        } catch (err) {
            console.error("❌ PDF error:", err);
            setMessage(`PDF error: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleClick = variant === "pdf" ? handlePDF : handlePrint;
    const Icon = variant === "pdf" ? FaFilePdf : FaPrint;
    const label = variant === "pdf" ? "Save as PDF" : "Print";

    return (
        <div className="inline-flex flex-col items-start">
            <button
                onClick={handleClick}
                disabled={loading}
                className={`
                    flex items-center gap-2 px-4 py-2 rounded font-semibold
                    transition-all duration-200
                    ${variant === "pdf"
                        ? "bg-error text-white hover:bg-error/90"
                        : "bg-navy text-white hover:bg-navy/90"
                    }
                    ${loading ? "opacity-50 cursor-not-allowed" : "hover:shadow-lg"}
                    ${className}
                `}
                title={loading ? "Processing..." : label}
            >
                {loading ? (
                    <span className="animate-spin text-lg">⟳</span>
                ) : (
                    <Icon className="text-lg" />
                )}
                <span>{loading ? "Processing..." : label}</span>
            </button>
            {message && (
                <span className={`
                    text-xs mt-2 px-2 py-1 rounded
                    ${message.includes("failed") || message.includes("error") || message.includes("only available")
                        ? "bg-error/10 text-error"
                        : "bg-green/10 text-green-dark"
                    }
                `}>
                    {message}
                </span>
            )}
        </div>
    );
}
