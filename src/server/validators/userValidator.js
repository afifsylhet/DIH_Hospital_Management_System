import Joi from 'joi';

const userValidationSchema = Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().min(5).max(50).required(),
    password: Joi.string().min(6).max(15).required(),
    role: Joi.string().valid('admin', 'user').default('user'),
    phoneNumber: Joi.string().length(11).pattern(/^[0-9]+$/).required(),
    gender: Joi.string()
        .valid('male', 'female', 'other', 'Male', 'Female', 'Other')
        .insensitive()
        .required()
});

export default userValidationSchema;



