import Joi from 'joi';

const incomeItemSchema = Joi.object({
    itemName: Joi.string().required(),
    subCategory: Joi.string().optional(),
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
    unit: Joi.number().min(1).required(),
    unitPrice: Joi.number().min(0).required(),
    totalPrice: Joi.number().min(0).required(),
    remarks: Joi.string().allow('').optional(),
    medicines: Joi.array().items(
        Joi.object({
            medicineId: Joi.string().required(),
            quantity: Joi.number().required()
        })
    ).optional()
});

const invoiceValidationSchema = Joi.object({
    invoiceNo: Joi.string().optional(), // generated in controller
    userId: Joi.string().required(),
    userName: Joi.string().required(),
    patient: Joi.string().required(),
    patientPhone: Joi.string().required(),
    patientId: Joi.string().required(), // Link to patient document
    patientGender: Joi.string().allow('').optional(),
    patientAge: Joi.alternatives().try(Joi.number(), Joi.string().allow('')).optional(),
    patientAddress: Joi.string().allow('').optional(),
    medicines: Joi.array().optional(),
    incomeItems: Joi.array().items(incomeItemSchema).min(1).required(),
    grandTotal: Joi.number().min(0).required(),
    priceInWords: Joi.string().required(),
    date: Joi.date().optional(),
    initialPayment: Joi.number().min(0).optional(),
    paymentMethod: Joi.string().valid('Cash', 'Card', 'Bank Transfer', 'Mobile Banking').optional(),
    payments: Joi.array().optional(), // Payment history
    totalPaid: Joi.number().min(0).optional(),
    balance: Joi.number().optional(),
    discount: Joi.number().min(0).optional(), // Discount amount
    payableAmount: Joi.number().min(0).optional() // Grand Total - Discount
}).unknown(true); // Allow unknown fields for flexibility

export default invoiceValidationSchema;
