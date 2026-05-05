import expenseDB from '../models/expenseModel.js';
import expenseValidationSchema from '../validators/expenseValidator.js';

export const createExpense = (req, res) => {
    const { error } = expenseValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const expense = {
        userId: req.body.userId,
        userName: req.body.userName,
        category: req.body.category,
        amount: req.body.amount,
        amountInWords: req.body.amountInWords || '',
        paidTo: req.body.paidTo,
        phoneNumber: req.body.phoneNumber,
        address: req.body.address,
        voucherNo: req.body.voucherNo,
        details: req.body.details,
        remarks: req.body.remarks || '',
        date: req.body.date ? new Date(req.body.date) : new Date(),
        createdAt: new Date()
    };
    expenseDB.insert(expense, (err, newDoc) => {
        if (err) return res.status(500).json({ message: 'Failed to create expense', error: err });
        res.status(201).json(newDoc);
    });
};

export const getAllExpenses = (req, res) => {
    expenseDB.find({}).sort({ date: -1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch expenses', error: err });
        res.json(docs);
    });
};

export const getExpenseById = (req, res) => {
    expenseDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Expense not found' });
        res.json(doc);
    });
};

export const updateExpense = (req, res) => {
    const { error } = expenseValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const update = {
        userId: req.body.userId,
        userName: req.body.userName,
        category: req.body.category,
        amount: req.body.amount,
        amountInWords: req.body.amountInWords || '',
        paidTo: req.body.paidTo,
        phoneNumber: req.body.phoneNumber,
        address: req.body.address,
        voucherNo: req.body.voucherNo,
        details: req.body.details,
        remarks: req.body.remarks || '',
        date: req.body.date ? new Date(req.body.date) : new Date(),
        updatedDate: new Date()
    };
    expenseDB.update({ _id: req.params.id }, { $set: update }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Expense not found or update failed' });
        expenseDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Expense not found after update' });
            res.json(doc);
        });
    });
};

export const deleteExpense = (req, res) => {
    expenseDB.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
        if (err || numRemoved === 0) return res.status(404).json({ message: 'Expense not found or delete failed' });
        res.json({ message: 'Expense deleted' });
    });
};
