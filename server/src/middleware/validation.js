const { validationResult, body, param, query } = require('express-validator');
const { errorResponse } = require('../utils/response');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg
    }));
    return errorResponse(res, 'Validation error in request parameters', 400, formatted);
  }
  next();
};

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').optional().isIn(['student', 'admin']).withMessage('Role must be student or admin'),
  handleValidationErrors
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const messageValidation = [
  body('content').trim().notEmpty().withMessage('Message content cannot be empty'),
  handleValidationErrors
];

const conversationValidation = [
  body('title').optional().trim().isLength({ max: 100 }).withMessage('Title too long'),
  handleValidationErrors
];

const collectionValidation = [
  body('name').trim().notEmpty().withMessage('Collection name is required'),
  handleValidationErrors
];

const feedbackValidation = [
  body('rating').isIn(['positive', 'negative']).withMessage('Rating must be positive or negative'),
  body('comment').optional().trim(),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  registerValidation,
  loginValidation,
  messageValidation,
  conversationValidation,
  collectionValidation,
  feedbackValidation
};
