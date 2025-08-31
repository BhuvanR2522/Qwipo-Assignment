const { body, param, query, validationResult } = require('express-validator');

// Validation rules for customer creation/update
const validateCustomer = [
  body('first_name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('First name is required and must be between 1 and 50 characters'),
  body('last_name')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Last name is required and must be between 1 and 50 characters'),
  body('phone_number')
    .trim()
    .matches(/^[\+]?[1-9][\d]{0,15}$/)
    .withMessage('Phone number must be a valid international format'),
];

// Validation rules for address creation/update
const validateAddress = [
  body('address_details')
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Address details are required and must be between 1 and 200 characters'),
  body('city')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('City is required and must be between 1 and 50 characters'),
  body('state')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('State is required and must be between 1 and 50 characters'),
  body('pin_code')
    .trim()
    .isLength({ min: 1, max: 10 })
    .withMessage('Pin code is required and must be between 1 and 10 characters'),
];

// Validation for ID parameters
const validateId = [
  param('id').isInt({ min: 1 }).withMessage('ID must be a positive integer'),
];

const validateAddressId = [
  param('addressId').isInt({ min: 1 }).withMessage('Address ID must be a positive integer'),
];

// Validation for query parameters
const validateCustomerQuery = [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('search').optional().isString().withMessage('Search must be a string'),
  query('sortBy').optional().isIn(['first_name', 'last_name', 'phone_number']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
];

// Middleware to check validation results
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array()
    });
  }
  next();
};

module.exports = {
  validateCustomer,
  validateAddress,
  validateId,
  validateAddressId,
  validateCustomerQuery,
  handleValidationErrors
};
