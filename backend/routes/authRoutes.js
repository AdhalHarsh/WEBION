import express from 'express';
import { login, logout, signup } from '../controllers/authController.js';
import asyncHandler from '../middleware/asyncHandler.js';
import {
  loginValidation,
  signupValidation
} from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/signup', signupValidation, asyncHandler(signup));
router.post('/login', loginValidation, asyncHandler(login));
router.post('/logout', asyncHandler(logout));

export default router;