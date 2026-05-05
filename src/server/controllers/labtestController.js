import labtestDB from '../models/labtestModel.js';
import labtestValidationSchema from '../validators/labtestValidator.js';

export const createLabTest = (req, res) => {
    const { error } = labtestValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    labtestDB.insert(req.body, (err, newTest) => {
        if (err) return res.status(500).json({ message: 'Failed to create lab test', error: err });
        res.status(201).json(newTest);
    });
};

export const getLabTests = (req, res) => {
    labtestDB.find({}, (err, docs) => {
        if (err) return res.status(500).json({ message: 'Failed to fetch lab tests', error: err });
        res.json(docs);
    });
};

export const getLabTestById = (req, res) => {
    labtestDB.findOne({ _id: req.params.id }, (err, doc) => {
        if (err || !doc) return res.status(404).json({ message: 'Lab test not found' });
        res.json(doc);
    });
};

export const updateLabTest = (req, res) => {
    const { error } = labtestValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    labtestDB.update({ _id: req.params.id }, { $set: req.body }, {}, (err, numReplaced) => {
        if (err || numReplaced === 0) return res.status(404).json({ message: 'Lab test not found or update failed' });
        labtestDB.findOne({ _id: req.params.id }, (err, doc) => {
            if (err || !doc) return res.status(404).json({ message: 'Lab test not found after update' });
            res.json(doc);
        });
    });
};

export const deleteLabTest = (req, res) => {
    labtestDB.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
        if (err || numRemoved === 0) return res.status(404).json({ message: 'Lab test not found or delete failed' });
        res.json({ message: 'Lab test deleted' });
    });
};
