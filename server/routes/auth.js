import { Router } from 'express';
import {
  register, login, logout, refresh, verifyEmail, forgotPassword, resetPassword,
} from '../controllers/authController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

import { rateLimit } from '../middleware/rateLimit.js';

const router = Router();

const authBurstLimit = rateLimit({ max: 20, windowMs: 60000 });

router.post('/register', authBurstLimit, register);
router.post('/login', authBurstLimit, login);
router.post('/refresh', refresh);
router.get('/verify-email', verifyEmail);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.post('/logout', authMiddleware, logout);

export default router;
