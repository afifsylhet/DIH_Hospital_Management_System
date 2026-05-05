import Joi from 'joi';

const labtestValidationSchema = Joi.object({
    testName: Joi.string().required(),
    testPrice: Joi.number().min(0).required()
});

export default labtestValidationSchema;
