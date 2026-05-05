import Joi from 'joi';

const medicineValidationSchema = Joi.object({
    userId: Joi.string().required(),
    userName: Joi.string().required(),
    name: Joi.string().min(1).required(),
    batchNo: Joi.string().required(),
    purchasePrice: Joi.number().required(),
    salePrice: Joi.number().required(),
    quantity: Joi.number().required(),
    fixedQuantity: Joi.number().required(),
    expiryDate: Joi.date().optional(),
    createdAt: Joi.date().optional()
});

export default medicineValidationSchema;
