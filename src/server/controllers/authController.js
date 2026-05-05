import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import userDB from '../models/AuthModel.js';
import nodemailer from 'nodemailer';
import crypto from 'crypto';
import userValidationSchema from '../validators/userValidator.js';

const JWT_SECRET = '5f8c12eb947d8a3b6c72f49e9a4e0oekfd3fbb61a8d7c9e4f5a1c7d2e9b0f6a3c' || 'your_jwt_secret';
const OTP_EXPIRY_MINUTES = 10;

// In-memory OTP store (for demo; use DB in production)
const otpStore = {};

// Helper: send OTP email
async function sendOTPEmail(email, otp) {
    // Configure your email transport here
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: 'plate0681@gmail.com',
            pass: 'piqtrlkxjhkrzrwm'
        }
    });

    await transporter.sendMail({
        from: 'plate0681@gmail.com',
        to: email,
        subject: 'Your OTP Code',
        text: `Your OTP code is: ${otp}`
    });
}

export const register = async (req, res) => {
    const { error } = userValidationSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    // userDB is already required
    const { name, email, password, role, phoneNumber, gender } = req.body;
    userDB.findOne({ email }, async (err, user) => {
        if (user) return res.status(400).json({ message: 'User already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpStore[email] = { otp, expires: Date.now() + OTP_EXPIRY_MINUTES * 60000 };
        await sendOTPEmail(email, otp);
        userDB.insert({ name, email, password: hashedPassword, role, phoneNumber, gender, verified: false, createdAt: new Date() }, (err, newUser) => {
            if (err) return res.status(500).json({ message: 'Registration failed' });
            res.status(201).json({ message: 'OTP sent to email. Please verify.' });
        });
    });
};

export const verifyOTP = async (req, res) => {
    // userDB is already required
    const { email, otp } = req.body;
    const record = otpStore[email];
    if (!record || record.otp !== otp || record.expires < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    userDB.update({ email }, { $set: { verified: true } }, {}, (err) => {
        if (err) return res.status(500).json({ message: 'Verification failed' });
        delete otpStore[email];
        res.json({ message: 'Email verified successfully' });
    });
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    userDB.findOne({ email }, async (err, user) => {
        if (!user) return res.status(400).json({ message: 'Invalid credentials' });
        if (!user.verified) return res.status(403).json({ message: 'Email not verified' });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials' });
        const token = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '30d' });
        res.json({
            token,
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                phoneNumber: user.phoneNumber,
                gender: user.gender,
                verified: user.verified
            }
        });
    });
};

export const requestResetPassword = async (req, res) => {
    const { email } = req.body;
    userDB.findOne({ email }, async (err, user) => {
        if (!user) return res.status(400).json({ message: 'User not found' });
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpStore[email] = { otp, expires: Date.now() + OTP_EXPIRY_MINUTES * 60000 };
        await sendOTPEmail(email, otp);
        res.json({ message: 'OTP sent to email' });
    });
};

export const resetPassword = async (req, res) => {
    const { email, otp, newPassword } = req.body;
    const record = otpStore[email];
    if (!record || record.otp !== otp || record.expires < Date.now()) {
        return res.status(400).json({ message: 'Invalid or expired OTP' });
    }
    bcrypt.hash(newPassword, 10).then(hashedPassword => {
        userDB.update({ email }, { $set: { password: hashedPassword } }, {}, (err) => {
            if (err) return res.status(500).json({ message: 'Password reset failed' });
            delete otpStore[email];
            res.json({ message: 'Password reset successful' });
        });
    });
};

export const logout = (req, res) => {
    // JWT logout is handled on client side
    res.json({ message: 'Logged out successfully' });
};

export const resendOTP = async (req, res) => {
    const { email } = req.body;
    userDB.findOne({ email }, async (err, user) => {
        if (!user) return res.status(404).json({ message: 'User not found' });
        if (user.verified) return res.status(400).json({ message: 'User already verified' });
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        otpStore[email] = { otp, expires: Date.now() + OTP_EXPIRY_MINUTES * 60000 };
        await sendOTPEmail(email, otp);
        res.json({ message: 'OTP resent to email' });
    });
};
