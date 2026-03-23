import express from 'express';
import { getOrders, placeOrder } from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../middleware/asyncHandler.js';

const router = express.Router();

router.use(protect);

router.post('/', asyncHandler(placeOrder));
router.get('/', asyncHandler(getOrders));

export default router;