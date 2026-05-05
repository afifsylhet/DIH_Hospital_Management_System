import React, { useEffect, useState } from "react";
import Card from "../components/ui/Card";
import Table from "../components/ui/Table";
import axios from "../axiosConfig";
import logo from "../assets/rtmlogo.png";
import afifImg from "../assets/afif.jpg";
import { formatDate } from '../utils/dateUtils';

const COMPANY = {
    logo: logo,
    name: "Dr. Irshad Ali Hospital",
    address: "Mohammadpur, Isamati, Zakigonj, Sylhet",
    phone: "+880 1341-930284",
};

const DEVELOPER = {
    photo: afifImg,
    name: "Afif Ahmed",
    phones: ["+8801739945728", "+8801839807558"],
    email: "afif.ahmed@yahoo.com",
};

const HomePage = () => {
    const [medicines, setMedicines] = useState([]);
    useEffect(() => {
        axios.get("/api/medicines").then(res => setMedicines(res.data));
    }, []);

    // Expiring/Expired logic
    const today = new Date();
    const expiring = medicines.filter(med => {
        const exp = new Date(med.expiryDate);
        const days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
        return days <= 45 && days >= 0;
    });
    const expired = medicines.filter(med => new Date(med.expiryDate) < today);

    // Low stock logic (exclude expired medicines)
    const lowStock = medicines.filter(med => {
        const isExpired = new Date(med.expiryDate) < today;
        return Number(med.quantity) < 100 && !isExpired;
    });

    // Table column definitions
    const expColumns = [
        { key: "name", label: "Name" },
        { key: "batchNo", label: "Batch No" },
        { key: "expiryDate", label: "Expiry Date" },
        { key: "daysLeft", label: "Days Left" },
        { key: "quantity", label: "Quantity" },
    ];
    const expTableData = [
        ...expiring.map(med => {
            const exp = new Date(med.expiryDate);
            const days = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
            return {
                ...med,
                expiryDate: formatDate(exp),
                daysLeft: days,
                rowClass: "bg-yellow-50"
            };
        }),
        ...expired.map(med => ({
            ...med,
            expiryDate: formatDate(med.expiryDate),
            daysLeft: "Expired",
            rowClass: "bg-red-100 text-error"
        }))
    ];
    const lowStockColumns = [
        { key: "name", label: "Name" },
        { key: "batchNo", label: "Batch No" },
        { key: "quantity", label: "Quantity" },
        { key: "expiryDate", label: "Expiry Date" },
    ];
    const lowStockTableData = lowStock.map(med => ({
        ...med,
        expiryDate: formatDate(med.expiryDate),
        rowClass: "bg-yellow-100"
    }));

    return (
        <div className="min-h-screen bg-[var(--color-gray-light)] flex flex-col md:flex-row">
            {/* Left Section */}
            <div className="md:w-1/3 w-full flex flex-col items-center  p-8 bg-[var(--color-white)] shadow-lg">
                <Card className="w-full max-w-sm p-6 flex flex-col items-center bg-[var(--color-white)] border border-[var(--color-gray)]">
                    <img src={COMPANY.logo} alt="Company Logo" className="mb-4  w-30 h-20 object-cover" />
                    <h1 className="text-xl font-bold text-[var(--color-navy)] text-center mb-2">{COMPANY.name}</h1>
                    <div className="text-[var(--color-gray-dark)] text-center mb-1">{COMPANY.address}</div>
                    <div className="text-[var(--color-gray-dark)] text-center mb-4">Tel: {COMPANY.phone}</div>
                    {/* <div className="w-full bg-[var(--color-gray-light)] rounded-lg p-3 mt-2 flex items-center gap-3 border border-[var(--color-gray)]">
                        <img src={DEVELOPER.photo} alt="Developer" className="rounded-full w-12 h-12 border border-[var(--color-gray)]" />
                        <div className="flex-1">
                            <div className="text-sm font-semibold text-[var(--color-navy)]">{DEVELOPER.name}</div>
                            <div className="text-xs text-[var(--color-gray-dark)]">Phone: {DEVELOPER.phones.join(", ")}</div>
                            <div className="text-xs text-[var(--color-gray-dark)]">Email: {DEVELOPER.email}</div>
                        </div>
                    </div> */}
                    <div className="w-full mt-4 p-3 rounded-lg bg-[var(--color-gray-light)] border border-[var(--color-gray)] flex items-center gap-3">
                        <img src={DEVELOPER.photo} alt="Developer" className="rounded-full w-12 h-12 border border-[var(--color-gray)]" />
                        <div className="flex-1">
                            <div className="text-xs text-[var(--color-gray-dark)] mb-1">Developed by</div>
                            <div className="text-sm font-semibold text-[var(--color-navy)]">Afif Ahmed</div>
                            <div className="text-xs text-[var(--color-gray-dark)]">+8801739945728</div>
                            <div className="text-xs text-[var(--color-gray-dark)]">afif.ahmed@yahoo.com</div>
                        </div>
                    </div>
                </Card>
            </div>
            {/* Right Section */}
            <div className="md:w-2/3 w-full p-8 flex flex-col gap-8">
                {/* Expiring & Expired Medicines Table */}
                <Card className="mb-6 bg-[var(--color-white)] border border-[var(--color-gray)]">
                    <h2 className="text-lg font-bold text-[var(--color-navy)] mb-4">Expiring & Expired Medicines</h2>
                    <Table columns={expColumns} data={expTableData.map(row => ({ ...row, rowClass: row.daysLeft === 'Expired' ? 'bg-[var(--color-error)] text-white' : 'bg-[var(--color-warning)]' }))} striped={false} />
                </Card>
                {/* Low Stock Medicines Table */}
                <Card className="bg-[var(--color-white)] border border-[var(--color-gray)]">
                    <h2 className="text-lg font-bold text-[var(--color-navy)] mb-4">Low Stock Medicines</h2>
                    <Table columns={lowStockColumns} data={lowStockTableData.map(row => ({ ...row, rowClass: 'bg-[var(--color-warning)]' }))} striped={false} />
                </Card>
            </div>
        </div>
    );
};

export default HomePage;
