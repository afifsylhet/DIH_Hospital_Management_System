import incomeDB from '../models/incomeModel.js';
import Joi from 'joi';
import incomeValidationSchema from '../validators/incomeValidator.js';

const INCOME_CATEGORIES = [
    'Doctor consultation fee',
    'Admission Fee',
    'Diagnostic Test Fee',
    'Medicine Cost',
    'Cabin/Bed Charge',
    'OT Charge',
    'Discharge Fee',
    'Service Charge',
    'Others Fee/Charge',
    'C - Section Package',
    'Normal Delivery Package'
];

// Helper: Validate income data
function validateIncome(data) {
    if (!data.category || !INCOME_CATEGORIES.includes(data.category)) {
        return 'Invalid or missing category';
    }
    if (typeof data.amount !== 'number' || isNaN(data.amount)) {
        return 'Amount is required and must be a number';
    }
    if (data.category === 'Others Fee/Charge' && (!data.remarks || data.remarks.trim() === '')) {
        return 'Remarks are required for Others Fee/Charge';
    }
    return null;
}

export const createIncome = (req, res) => {
    const { error } = incomeValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const income = {
        category: req.body.category,
        itemName: req.body.itemName,
        price: req.body.price,
        userName: req.body.userName,
        createdAt: req.body.createdAt ? new Date(req.body.createdAt) : new Date(),
        remarks: req.body.remarks || ''
    };

    // Prevent duplicate: check for existing income with same fields within ±2 minutes
    const timeWindow = 2 * 60 * 1000; // 2 minutes in ms
    const createdAtStart = new Date(income.createdAt.getTime() - timeWindow);
    const createdAtEnd = new Date(income.createdAt.getTime() + timeWindow);
    incomeDB.findOne({
        category: income.category,
        itemName: income.itemName,
        price: income.price,
        userName: income.userName,
        createdAt: { $gte: createdAtStart, $lte: createdAtEnd }
    }, (err, existing) => {
        if (err) return res.status(500).json({ message: 'Failed to check for duplicates', error: err });
        if (existing) return res.status(409).json({ message: 'Duplicate income entry detected', existing });
        incomeDB.insert(income, (err, newDoc) => {
            if (err) return res.status(500).json({ message: 'Failed to create income', error: err });
            res.status(201).json(newDoc);
        });
    });
};

export const getAllIncomes = (req, res) => {
    incomeDB.find({}).sort({ createdAt: -1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch incomes', error: err });
        res.json(docs);
    });
};

export const getIncomeById = (req, res) => {
    incomeDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Income not found' });
        res.json(doc);
    });
};

export const updateIncome = (req, res) => {
    const { error } = incomeValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const update = {
        category: req.body.category,
        itemName: req.body.itemName,
        price: req.body.price,
        userName: req.body.userName,
        createdAt: req.body.createdAt ? new Date(req.body.createdAt) : new Date(),
        remarks: req.body.remarks || ''
    };
    incomeDB.update({ _id: req.params.id }, { $set: update }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Income not found or update failed' });
        incomeDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Income not found after update' });
            res.json(doc);
        });
    });
};

export const deleteIncome = (req, res) => {
    incomeDB.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
        if (err || numRemoved === 0) return res.status(404).json({ message: 'Income not found or delete failed' });
        res.json({ message: 'Income deleted' });
    });
};
