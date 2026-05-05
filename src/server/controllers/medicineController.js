import medicineDB from '../models/medicineModel.js';
import Joi from 'joi';
import medicineValidationSchema from '../validators/medicineValidator.js';

// Helper: Validate medicine data
function validateMedicine(data) {
    if (!data.name || typeof data.name !== 'string') return 'Name is required';
    if (typeof data.purchasePrice !== 'number' || isNaN(data.purchasePrice)) return 'Purchase price is required and must be a number';
    if (typeof data.salePrice !== 'number' || isNaN(data.salePrice)) return 'Sale price is required and must be a number';
    if (typeof data.quantity !== 'number' || isNaN(data.quantity)) return 'Quantity is required and must be a number';
    return null;
}

export const createMedicine = (req, res) => {
    const { error } = medicineValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const medicine = {
        userId: req.body.userId,
        userName: req.body.userName,
        name: req.body.name,
        batchNo: req.body.batchNo,
        purchasePrice: req.body.purchasePrice,
        salePrice: req.body.salePrice,
        quantity: req.body.quantity,
        fixedQuantity: req.body.fixedQuantity,
        expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : null,
        createdAt: new Date()
    };
    medicineDB.insert(medicine, (err, newDoc) => {
        if (err) return res.status(500).json({ message: 'Failed to create medicine', error: err });
        res.status(201).json(newDoc);
    });
};

export const getAllMedicines = (req, res) => {
    medicineDB.find({}).sort({ name: 1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch medicines', error: err });
        res.json(docs);
    });
};

export const getMedicineById = (req, res) => {
    medicineDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Medicine not found' });
        res.json(doc);
    });
};

export const updateMedicine = (req, res) => {
    const { error } = medicineValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const update = {
        userId: req.body.userId,
        userName: req.body.userName,
        name: req.body.name,
        batchNo: req.body.batchNo,
        purchasePrice: req.body.purchasePrice,
        salePrice: req.body.salePrice,
        quantity: req.body.quantity,
        fixedQuantity: req.body.fixedQuantity,
        expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : null,
        updatedDate: new Date()
    };
    medicineDB.update({ _id: req.params.id }, { $set: update }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Medicine not found or update failed' });
        medicineDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Medicine not found after update' });
            res.json(doc);
        });
    });
};

export const deleteMedicine = (req, res) => {
    medicineDB.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
        if (err || numRemoved === 0) return res.status(404).json({ message: 'Medicine not found or delete failed' });
        res.json({ message: 'Medicine deleted' });
    });
};

// Extra: Check for expired medicines
export const getExpiredMedicines = (req, res) => {
    const now = new Date();
    medicineDB.find({ expiryDate: { $lte: now } }, (err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch expired medicines', error: err });
        res.json(docs);
    });
};
