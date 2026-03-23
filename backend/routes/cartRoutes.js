import express from 'express';
import {
  addToCart,
  getCart,
  removeFromCart,
  updateCartQuantity
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  cartAddValidation,
  cartRemoveValidation,
  cartUpdateValidation
} from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/add', cartAddValidation, asyncHandler(addToCart));
router.put('/update', cartUpdateValidation, asyncHandler(updateCartQuantity));
router.get('/', asyncHandler(getCart));
router.delete('/remove', cartRemoveValidation, asyncHandler(removeFromCart));

export default router;