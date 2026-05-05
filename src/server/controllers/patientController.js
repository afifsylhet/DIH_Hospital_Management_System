import patientDB from '../models/patientModel.js';
import patientValidationSchema from '../validators/patientValidator.js';

export const createPatient = (req, res) => {
    const { error } = patientValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const patient = {
        userId: req.body.userId,
        userName: req.body.userName,
        name: req.body.name,
        phone: req.body.phone,
        email: req.body.email || '',
        age: req.body.age,
        gender: req.body.gender,
        address: req.body.address || '',
        type: req.body.type,
        admissionDate: req.body.admissionDate ? new Date(req.body.admissionDate) : null,
        dischargeDate: req.body.dischargeDate ? new Date(req.body.dischargeDate) : null,
        createdAt: new Date()
    };
    patientDB.insert(patient, (err, newDoc) => {
        if (err) return res.status(500).json({ message: 'Failed to create patient', error: err });
        res.status(201).json(newDoc);
    });
};

export const getAllPatients = (req, res) => {
    patientDB.find({}).sort({ createdAt: -1 }).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch patients', error: err });
        res.json(docs);
    });
};

export const getPatientById = (req, res) => {
    patientDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Patient not found' });
        res.json(doc);
    });
};

export const updatePatient = (req, res) => {
    const { error } = patientValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const update = {
        userId: req.body.userId,
        userName: req.body.userName,
        name: req.body.name,
        phone: req.body.phone,
        email: req.body.email || '',
        age: req.body.age,
        gender: req.body.gender,
        address: req.body.address || '',
        type: req.body.type,
        admissionDate: req.body.admissionDate ? new Date(req.body.admissionDate) : null,
        dischargeDate: req.body.dischargeDate ? new Date(req.body.dischargeDate) : null,
        updatedDate: new Date()
    };
    patientDB.update({ _id: req.params.id }, { $set: update }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Patient not found or update failed' });
        patientDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Patient not found after update' });
            res.json(doc);
        });
    });
};

export const deletePatient = (req, res) => {
    patientDB.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
        if (err || numRemoved === 0) return res.status(404).json({ message: 'Patient not found or delete failed' });
        res.json({ message: 'Patient deleted' });
    });
};

// Live search patients by name or phone
export const searchPatients = (req, res) => {
    const { query } = req.query;
    if (!query || query.trim() === '') {
        return res.json([]);
    }

    // Create regex for case-insensitive search
    const searchRegex = new RegExp(query, 'i');

    // Search by name or phone
    patientDB.find({
        $or: [
            { name: searchRegex },
            { phone: searchRegex }
        ]
    }).limit(10).exec((err, docs) => {
        if (err) return res.status(500).json({ message: 'Search failed', error: err });
        res.json(docs);
    });
};
