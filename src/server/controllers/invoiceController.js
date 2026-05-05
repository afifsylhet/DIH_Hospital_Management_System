import invoiceDB from '../models/invoiceModel.js';
import incomeDB from '../models/incomeModel.js';
import medicineDB from '../models/medicineModel.js';
import patientDB from '../models/patientModel.js';
import Joi from 'joi';
import invoiceValidationSchema from '../validators/invoiceValidator.js';


// Helper: Convert number to words (simple, Taka only)
function numberToWords(num) {
    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    if (num === 0) return 'Zero';
    if (num < 0) return 'Minus ' + numberToWords(-num);
    let words = '';
    if (Math.floor(num / 10000000) > 0) {
        words += numberToWords(Math.floor(num / 10000000)) + ' Crore ';
        num %= 10000000;
    }
    if (Math.floor(num / 100000) > 0) {
        words += numberToWords(Math.floor(num / 100000)) + ' Lakh ';
        num %= 100000;
    }
    if (Math.floor(num / 1000) > 0) {
        words += numberToWords(Math.floor(num / 1000)) + ' Thousand ';
        num %= 1000;
    }
    if (Math.floor(num / 100) > 0) {
        words += numberToWords(Math.floor(num / 100)) + ' Hundred ';
        num %= 100;
    }
    if (num > 0) {
        if (words !== '') words += 'and ';
        if (num < 20) words += a[num];
        else {
            words += b[Math.floor(num / 10)];
            if (num % 10 > 0) words += ' ' + a[num % 10];
        }
    }
    return words.trim();
}

// Helper: Generate next invoice number (sequential, e.g., INV-001)
function generateInvoiceNo(callback) {
    invoiceDB.find({}).sort({ invoiceNo: -1 }).limit(1).exec((err, docs) => {
        if (err || !docs || docs.length === 0 || !docs[0].invoiceNo) return callback(null, 'INV-001');
        const lastNo = docs[0].invoiceNo.match(/INV-(\d+)/);
        let next = 1;
        if (lastNo && lastNo[1]) next = parseInt(lastNo[1], 10) + 1;
        callback(null, 'INV-' + String(next).padStart(3, '0'));
    });
}


// Create invoice and related incomes, update medicine stock
export const createInvoice = (req, res) => {
    // Calculate grandTotal and priceInWords, and generate invoiceNo
    const { incomeItems = [], patientId, initialPayment = 0, paymentMethod = 'Cash' } = req.body;
    let grandTotal = 0;
    const processedItems = incomeItems.map(item => {
        // Backward compatibility: default unit=1, unitPrice=amount, itemName=category
        const unit = typeof item.unit === 'number' && item.unit > 0 ? item.unit : 1;
        const unitPrice = typeof item.unitPrice === 'number' && item.unitPrice > 0 ? item.unitPrice : (typeof item.amount === 'number' ? item.amount : 0);
        const totalPrice = unit * unitPrice;
        grandTotal += totalPrice;
        return {
            itemName: item.itemName || item.category,
            subCategory: item.subCategory,
            category: item.category,
            unit,
            unitPrice,
            totalPrice,
            remarks: item.remarks || '',
            medicines: item.medicines || []
        };
    });
    const priceInWords = numberToWords(grandTotal) + ' Taka Only';

    // Validate with updated schema
    const { error } = invoiceValidationSchema.validate({ ...req.body, incomeItems: processedItems, grandTotal, priceInWords });
    if (error) return res.status(400).json({ message: error.details[0].message });

    // Validate patientId exists
    if (!patientId) {
        return res.status(400).json({ message: 'Patient ID is required' });
    }

    // Generate invoiceNo
    generateInvoiceNo((err, invoiceNo) => {
        if (err) return res.status(500).json({ message: 'Failed to generate invoice number' });
        const date = req.body.date ? new Date(req.body.date) : new Date();
        const incomeDocs = [];
        // Insert all income items into incomeDB
        let count = 0;
        processedItems.forEach((item, idx) => {
            const income = {
                category: item.category,
                itemName: item.itemName,
                price: item.totalPrice,
                userName: req.body.userName,
                createdAt: new Date(),
                remarks: item.remarks || '',
                invoiceNo: invoiceNo // Pass invoiceNo to income
            };
            incomeDB.insert(income, (err, newIncome) => {
                if (err) return res.status(500).json({ message: 'Failed to insert incomes', error: err });
                incomeDocs[idx] = newIncome;
                // Robust medicine stock update for any medicine-related category, always treat quantity as number
                if (/medicine/i.test(item.category) && Array.isArray(item.medicines)) {
                    for (const med of item.medicines) {
                        if (!med.medicineId || !med.quantity) continue;
                        medicineDB.findOne({ _id: med.medicineId }, (err, medicine) => {
                            if (err || !medicine) {
                                console.warn("No medicine found for ID:", med.medicineId);
                                return;
                            }
                            const currentQty = typeof medicine.quantity === 'number' ? medicine.quantity : Number(medicine.quantity) || 0;
                            const decQty = Number(med.quantity) || 0;
                            medicineDB.update(
                                { _id: med.medicineId },
                                { $set: { quantity: currentQty - decQty } },
                                {},
                                (err, numUpdated) => {
                                    if (err) {
                                        console.error("Medicine stock update failed:", err);
                                    } else if (numUpdated === 0) {
                                        console.warn("No medicine found for ID:", med.medicineId);
                                    } else {
                                        console.log(`Medicine stock updated for ID: ${med.medicineId}`);
                                    }
                                }
                            );
                        });
                    }
                }
                count++;
                if (count === processedItems.length) {
                    // Initialize payment array
                    const payments = [];
                    const numericInitialPayment = Number(initialPayment) || 0;
                    if (numericInitialPayment > 0) {
                        payments.push({
                            amountPaid: numericInitialPayment,
                            collectorName: req.body.userName,
                            collectionDate: new Date(),
                            paymentMethod: paymentMethod || 'Cash',
                            remarks: 'Initial payment'
                        });
                    }
                    const totalPaid = numericInitialPayment;
                    const balance = grandTotal - totalPaid;

                    // Now create invoice
                    const invoice = {
                        invoiceNo,
                        userId: req.body.userId,
                        userName: req.body.userName,
                        patient: req.body.patient,
                        patientPhone: req.body.patientPhone,
                        patientId: patientId,
                        incomeItems: processedItems.map((item, i) => ({
                            itemName: item.itemName,
                            subCategory: item.subCategory,
                            category: item.category,
                            unit: item.unit,
                            unitPrice: item.unitPrice,
                            totalPrice: item.totalPrice,
                            remarks: item.remarks,
                            linkedIncomeId: incomeDocs[i]?._id
                        })),
                        grandTotal,
                        priceInWords,
                        payments,
                        totalPaid,
                        balance,
                        date,
                        createdAt: new Date()
                    };
                    invoiceDB.insert(invoice, (err, newInvoice) => {
                        if (err) return res.status(500).json({ message: 'Failed to create invoice', error: err });
                        // Update linkedInvoiceId in incomes
                        const invoiceId = newInvoice._id;
                        incomeDB.update({ _id: { $in: incomeDocs.map(d => d._id) } }, { $set: { linkedInvoiceId: invoiceId } }, { multi: true }, () => { });

                        // Add invoice to patient's invoices array
                        patientDB.findOne({ _id: patientId }, (err, patient) => {
                            if (err || !patient) {
                                console.warn('Patient not found, invoice created but not linked to patient');
                                return res.status(201).json(newInvoice);
                            }

                            const patientInvoiceRecord = {
                                invoiceId: newInvoice._id,
                                invoiceNo: newInvoice.invoiceNo,
                                grandTotal: grandTotal,
                                date: date,
                                payments: payments,
                                totalPaid: totalPaid,
                                balance: balance
                            };

                            const currentInvoices = Array.isArray(patient.invoices) ? patient.invoices : [];
                            currentInvoices.push(patientInvoiceRecord);

                            patientDB.update(
                                { _id: patientId },
                                { $set: { invoices: currentInvoices } },
                                {},
                                (err, numUpdated) => {
                                    if (err) {
                                        console.error('Failed to update patient invoices:', err);
                                    }
                                    res.status(201).json(newInvoice);
                                }
                            );
                        });
                    });
                }
            });
        });
    });
};

export const getAllInvoices = (req, res) => {
    invoiceDB.find({}).sort({ date: -1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch invoices', error: err });
        res.json(docs);
    });
};

export const getInvoiceById = (req, res) => {
    invoiceDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Invoice not found' });
        res.json(doc);
    });
};

export const updateInvoice = (req, res) => {
    // For simplicity, only allow updating patient info, userId, userName, and date
    const update = {
        userId: req.body.userId,
        userName: req.body.userName,
        patient: req.body.patient,
        date: req.body.date ? new Date(req.body.date) : new Date(),
        updatedDate: new Date()
    };
    invoiceDB.update({ _id: req.params.id }, { $set: update }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Invoice not found or update failed' });
        invoiceDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Invoice not found after update' });
            res.json(doc);
        });
    });
};

export const deleteInvoice = (req, res) => {
    // First, find the invoice to get patientId
    invoiceDB.findOne({ _id: req.params.id }, (err, invoice) => {
        if (err || !invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        const invoiceId = invoice._id;
        const patientId = invoice.patientId;

        // Delete the invoice
        invoiceDB.remove({ _id: invoiceId }, {}, (err, numRemoved) => {
            if (err || numRemoved === 0) {
                return res.status(404).json({ message: 'Invoice not found or delete failed' });
            }

            // If invoice has patientId, remove it from patient's invoices array
            if (patientId) {
                patientDB.findOne({ _id: patientId }, (err, patient) => {
                    if (err || !patient) {
                        console.warn('Patient not found, invoice deleted but not removed from patient record');
                        return res.json({ message: 'Invoice deleted' });
                    }

                    // Remove invoice from patient's invoices array
                    const updatedInvoices = (patient.invoices || []).filter(
                        inv => inv.invoiceId !== invoiceId
                    );

                    patientDB.update(
                        { _id: patientId },
                        { $set: { invoices: updatedInvoices } },
                        {},
                        (err, numUpdated) => {
                            if (err) {
                                console.error('Failed to update patient invoices after deletion:', err);
                            }
                            res.json({ message: 'Invoice deleted' });
                        }
                    );
                });
            } else {
                res.json({ message: 'Invoice deleted' });
            }
        });
    });
};

// Add payment to existing invoice
export const addPayment = (req, res) => {
    const { amountPaid, paymentMethod = 'Cash', remarks = '' } = req.body;

    if (!amountPaid || Number(amountPaid) <= 0) {
        return res.status(400).json({ message: 'Valid payment amount is required' });
    }

    invoiceDB.findOne({ _id: req.params.id }, (err, invoice) => {
        if (err || !invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        const newPayment = {
            amountPaid: Number(amountPaid),
            collectorName: req.body.userName || req.body.collectorName,
            collectionDate: new Date(),
            paymentMethod: paymentMethod,
            remarks: remarks
        };

        const currentPayments = Array.isArray(invoice.payments) ? invoice.payments : [];
        currentPayments.push(newPayment);

        const totalPaid = currentPayments.reduce((sum, p) => sum + Number(p.amountPaid), 0);
        const balance = Number(invoice.grandTotal) - totalPaid;

        // Update invoice
        invoiceDB.update(
            { _id: req.params.id },
            { $set: { payments: currentPayments, totalPaid, balance } },
            {},
            (err, numUpdated) => {
                if (err || numUpdated === 0) {
                    return res.status(500).json({ message: 'Failed to add payment' });
                }

                // Also update patient's invoice record
                if (invoice.patientId) {
                    patientDB.findOne({ _id: invoice.patientId }, (err, patient) => {
                        if (err || !patient) {
                            console.warn('Patient not found, payment added but not updated in patient record');
                            return invoiceDB.findOne({ _id: req.params.id }, (err, updatedInvoice) => {
                                res.json(updatedInvoice);
                            });
                        }

                        const updatedInvoices = (patient.invoices || []).map(inv => {
                            if (inv.invoiceId === invoice._id) {
                                return {
                                    ...inv,
                                    payments: currentPayments,
                                    totalPaid,
                                    balance
                                };
                            }
                            return inv;
                        });

                        patientDB.update(
                            { _id: invoice.patientId },
                            { $set: { invoices: updatedInvoices } },
                            {},
                            (err, numUpdated) => {
                                if (err) {
                                    console.error('Failed to update patient invoice record:', err);
                                }
                                invoiceDB.findOne({ _id: req.params.id }, (err, updatedInvoice) => {
                                    res.json(updatedInvoice);
                                });
                            }
                        );
                    });
                } else {
                    invoiceDB.findOne({ _id: req.params.id }, (err, updatedInvoice) => {
                        res.json(updatedInvoice);
                    });
                }
            }
        );
    });
};

// Get invoices by patient ID
export const getInvoicesByPatient = (req, res) => {
    const { patientId } = req.params;

    invoiceDB.find({ patientId }).sort({ date: -1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch invoices', error: err });
        res.json(docs);
    });
};

// Update discount for an invoice
export const updateDiscount = (req, res) => {
    console.log('updateDiscount called with id:', req.params.id, 'discount:', req.body.discount);
    const { id } = req.params;
    const { discount } = req.body;

    // Validate discount
    const discountAmount = Number(discount) || 0;
    if (discountAmount < 0) {
        return res.status(400).json({ message: 'Discount cannot be negative' });
    }

    // Find the invoice
    invoiceDB.findOne({ _id: id }, (err, invoice) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch invoice', error: err });
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        // Validate discount doesn't exceed grand total
        if (discountAmount > invoice.grandTotal) {
            return res.status(400).json({ message: 'Discount cannot exceed grand total' });
        }

        // Calculate new payable amount and balance
        const payableAmount = invoice.grandTotal - discountAmount;
        const totalPaid = invoice.totalPaid || 0;
        const balance = payableAmount - totalPaid;

        // Update income items with proportional discount
        if (discountAmount > 0 && invoice.incomeItems && invoice.incomeItems.length > 0) {
            const discountPercentage = discountAmount / invoice.grandTotal;

            invoice.incomeItems.forEach((item) => {
                if (item.linkedIncomeId) {
                    const itemDiscount = Number(item.totalPrice) * discountPercentage;
                    const adjustedAmount = Number(item.totalPrice) - itemDiscount;

                    // Update the income record in income collection
                    incomeDB.update(
                        { _id: item.linkedIncomeId },
                        {
                            $set: {
                                discount: itemDiscount,
                                adjustedAmount: adjustedAmount,
                                discountPercentage: (discountPercentage * 100).toFixed(2) + '%'
                            }
                        },
                        {},
                        (err) => {
                            if (err) console.error('Failed to update income discount:', err);
                        }
                    );
                }
            });
        } else if (discountAmount === 0) {
            // Remove discount from all related income items
            invoice.incomeItems.forEach((item) => {
                if (item.linkedIncomeId) {
                    incomeDB.update(
                        { _id: item.linkedIncomeId },
                        {
                            $unset: { discount: true, adjustedAmount: true, discountPercentage: true }
                        },
                        {},
                        (err) => {
                            if (err) console.error('Failed to remove income discount:', err);
                        }
                    );
                }
            });
        }

        // Update invoice
        invoiceDB.update(
            { _id: id },
            {
                $set: {
                    discount: discountAmount,
                    payableAmount: payableAmount,
                    balance: balance
                }
            },
            {},
            (err, numUpdated) => {
                if (err) return res.status(500).json({ message: 'Failed to update discount', error: err });
                if (numUpdated === 0) return res.status(404).json({ message: 'Invoice not found' });

                // Sync with patient record
                if (invoice.patientId) {
                    patientDB.findOne({ _id: invoice.patientId }, (err, patient) => {
                        if (err || !patient) {
                            console.warn('Patient not found for invoice discount update');
                            return;
                        }

                        const invoices = Array.isArray(patient.invoices) ? patient.invoices : [];
                        const invoiceIndex = invoices.findIndex(inv => inv.invoiceId === id);

                        if (invoiceIndex !== -1) {
                            invoices[invoiceIndex].balance = balance;
                            invoices[invoiceIndex].discount = discountAmount;
                            invoices[invoiceIndex].payableAmount = payableAmount;

                            patientDB.update(
                                { _id: invoice.patientId },
                                { $set: { invoices: invoices } },
                                {},
                                (err) => {
                                    if (err) console.error('Failed to update patient invoice record:', err);
                                }
                            );
                        }
                    });
                }

                // Return updated invoice
                invoiceDB.findOne({ _id: id }, (err, updatedInvoice) => {
                    if (err) return res.status(500).json({ message: 'Failed to fetch updated invoice', error: err });
                    res.json(updatedInvoice);
                });
            }
        );
    });
};
