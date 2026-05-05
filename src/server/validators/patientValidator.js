import Joi from 'joi';

const patientValidationSchema = Joi.object({
    userId: Joi.string().required(),
    userName: Joi.string().required(),
    name: Joi.string().required(),
    phone: Joi.string().required(),
    email: Joi.string().allow('').optional(),
    age: Joi.number().required(),
    gender: Joi.string()
        .valid('Male', 'Female', 'Other')
        .insensitive()
        .required(),
    address: Joi.string().allow('').optional(),
    type: Joi.string().valid('Indoor', 'Outdoor', 'Other').required(),
    admissionDate: Joi.date().optional().allow(null, ''),
    dischargeDate: Joi.date().optional().allow(null, '')
});

export default patientValidationSchema;