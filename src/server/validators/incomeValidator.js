import Joi from 'joi';

const incomeValidationSchema = Joi.object({
    category: Joi.string().valid(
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
    ).required(),
    itemName: Joi.string().required(),
    price: Joi.number().min(0).required(),
    userName: Joi.string().required(),
    createdAt: Joi.date().required(),
    remarks: Joi.string().allow('').optional(),
});

export default incomeValidationSchema;
