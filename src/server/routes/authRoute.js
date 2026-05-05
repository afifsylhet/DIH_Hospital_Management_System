import express from 'express';
import passport from '../config/passport.js';
import { register, verifyOTP, resendOTP, login, requestResetPassword, resetPassword, logout } from '../controllers/authController.js';
const router = express.Router();

// Registration and OTP verification

// Login
router.post('/register', register);
router.post('/verify-otp', verifyOTP);
router.post('/resend-otp', resendOTP); // Resend OTP
router.post('/login', login);

// Password reset
router.post('/request-reset-password', requestResetPassword);
router.post('/reset-password', resetPassword);

// Logout (protected route)
router.post('/logout', passport.authenticate('jwt', { session: false }), logout);

export default router;
