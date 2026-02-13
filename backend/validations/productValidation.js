const Joi = require('joi');

const productValidation = {
    addProduct: Joi.object({
        name: Joi.string()
            .trim()
            .min(3)
            .max(255)
            .required()
            .messages({
                'string.empty': 'Name is required',
                'string.min': 'Name must be at least 3 characters long',
                'string.max': 'Name must not exceed 255 characters',
                'any.required': 'Name is required'
            }),
        
        description: Joi.string()
            .trim()
            .allow('', null)
            .optional()
            .max(1000)
            .messages({
                'string.max': 'Description must not exceed 1000 characters'
            }),
        
        quantity: Joi.number()
            .integer()
            .min(0)
            .optional()
            .messages({
                'number.base': 'Quantity must be a number',
                'number.integer': 'Quantity must be an integer',
                'number.min': 'Quantity must be at least 0'
            }),
        
        category_id: Joi.array()
            .items(
                Joi.number()
                    .integer()
                    .positive()
                    .messages({
                        'number.base': 'Category ID must be a number',
                        'number.integer': 'Category ID must be an integer',
                        'number.positive': 'Category ID must be a positive number'
                    })
            )
            .optional()
            .allow(null)
            .messages({
                'array.base': 'Category IDs must be an array'
            }),
        
        is_active: Joi.boolean()
            .optional()
            .messages({
                'boolean.base': 'is_active must be a boolean value'
            })
    }).required()
};

module.exports = productValidation;