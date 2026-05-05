import Joi from 'joi';

const expenseCategories = [
    'Surgeon/Doctor Charge',
    'Anesthesia Doctor Charge',
    'Medicine Cost',
    'Medical Supply Cost',
    'Oxygen Cost',
    'Staff Salary',
    'Stationaries',
    'Repair and Maintenance',
    'Utilities',
    'Travel Costs',
    'Food and Refreshment',
    'Other Cost'
];

const expenseValidationSchema = Joi.object({
    userId: Joi.string().required(),
    userName: Joi.string().required(),
    category: Joi.string().valid(...expenseCategories).required(),
    amount: Joi.number().positive().required(),
    amountInWords: Joi.string().optional(),
    paidTo: Joi.string().min(1).required(),
    phoneNumber: Joi.string().min(10).max(15).required(),
    address: Joi.string().min(1).required(),
    voucherNo: Joi.string().min(1).required(),
    details: Joi.string().min(1).required(),
    remarks: Joi.when('category', {
        is: 'Other Cost',
        then: Joi.string().min(1).required(),
        otherwise: Joi.string().optional()
    }),
    date: Joi.date().optional()
});

export default expenseValidationSchema;
