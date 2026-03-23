import { body, param, validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg
      }))
    });
  }

  next();
}

export const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 60 }).withMessage('Name must be 2-60 characters'),
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['customer', 'seller']).withMessage('Role must be customer or seller'),
  validateRequest
];

export const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Valid email is required').toLowerCase(),
  body('password').notEmpty().withMessage('Password is required').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  validateRequest
];

export const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required').isLength({ min: 2, max: 120 }).withMessage('Product name must be 2-120 characters').escape(),
  body('price').notEmpty().withMessage('Price is required').isFloat({ gt: 0 }).withMessage('Price must be a number greater than 0'),
  body('image').trim().notEmpty().withMessage('Image URL is required').isURL().withMessage('Image must be a valid URL'),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ min: 10, max: 1000 }).withMessage('Description must be 10-1000 characters').escape(),
  validateRequest
];

export const idParamValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid resource ID'),
  validateRequest
];

export const cartAddValidation = [
  body('productId').notEmpty().withMessage('productId is required').isInt({ min: 1 }).withMessage('productId must be a valid numeric ID'),
  body('quantity').optional().isInt({ min: 1, max: 99 }).withMessage('quantity must be between 1 and 99'),
  validateRequest
];

export const cartUpdateValidation = [
  body('productId').notEmpty().withMessage('productId is required').isInt({ min: 1 }).withMessage('productId must be a valid numeric ID'),
  body('quantity').notEmpty().withMessage('quantity is required').isInt({ min: 0, max: 99 }).withMessage('quantity must be between 0 and 99'),
  validateRequest
];

export const cartRemoveValidation = [
  body('productId').notEmpty().withMessage('productId is required').isInt({ min: 1 }).withMessage('productId must be a valid numeric ID'),
  validateRequest
];