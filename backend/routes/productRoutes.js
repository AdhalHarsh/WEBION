import express from 'express';
import {
  addProduct,
  deleteProduct,
  getProductById,
  getProducts
} from '../controllers/productController.js';
import { authorizeRoles, protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  idParamValidation,
  productValidation
} from '../middleware/validationMiddleware.js';

const router = express.Router();

router.get('/', asyncHandler(getProducts));
router.get('/:id', idParamValidation, asyncHandler(getProductById));
router.post('/', protect, authorizeRoles('seller'), productValidation, asyncHandler(addProduct));
router.delete('/:id', protect, authorizeRoles('seller'), idParamValidation, asyncHandler(deleteProduct));

export default router;