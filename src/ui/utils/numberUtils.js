// Utility functions for number conversion and voucher generation

/**
 * Convert a number to words (supports up to crores)
 * @param {number} num - The number to convert
 * @returns {string} - The number in words
 */
export function numberToWords(num) {
    if (num === 0) return "Zero";

    const ones = [
        "", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
        "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen",
        "Seventeen", "Eighteen", "Nineteen"
    ];

    const tens = [
        "", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"
    ];

    function convertHundreds(n) {
        let result = "";

        if (n >= 100) {
            result += ones[Math.floor(n / 100)] + " Hundred ";
            n %= 100;
        }

        if (n >= 20) {
            result += tens[Math.floor(n / 10)] + " ";
            n %= 10;
        }

        if (n > 0) {
            result += ones[n] + " ";
        }

        return result;
    }

    let result = "";
    let crores = Math.floor(num / 10000000);
    let lakhs = Math.floor((num % 10000000) / 100000);
    let thousands = Math.floor((num % 100000) / 1000);
    let hundreds = num % 1000;

    if (crores > 0) {
        result += convertHundreds(crores) + "Crore ";
    }

    if (lakhs > 0) {
        result += convertHundreds(lakhs) + "Lakh ";
    }

    if (thousands > 0) {
        result += convertHundreds(thousands) + "Thousand ";
    }

    if (hundreds > 0) {
        result += convertHundreds(hundreds);
    }

    return result.trim() + " Only";
}

/**
 * Generate a voucher number with current date
 * @returns {string} - Formatted voucher number
 */
export function generateVoucherNo() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    // Format: DV-YYYY-MM-DD-HHMMSS
    return `DV-${year}-${month}-${day}-${hours}${minutes}${seconds}`;
}

/**
 * Format a number as currency
 * @param {number} amount - The amount to format
 * @returns {string} - Formatted currency string
 */
export function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'BDT',
        minimumFractionDigits: 2
    }).format(amount);
}

/**
 * Parse a currency string to number
 * @param {string} currencyStr - The currency string to parse
 * @returns {number} - The parsed number
 */
export function parseCurrency(currencyStr) {
    if (typeof currencyStr !== 'string') return 0;
    return parseFloat(currencyStr.replace(/[^\d.-]/g, '')) || 0;
}