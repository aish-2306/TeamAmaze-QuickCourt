"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
const registerSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100),
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8).max(100),
    role: zod_1.z.enum(['PLAYER', 'OWNER']).default('PLAYER'),
    phone: zod_1.z.string().optional()
});
const loginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string()
});
const verifyEmailSchema = zod_1.z.object({
    token: zod_1.z.string()
});
const forgotPasswordSchema = zod_1.z.object({
    email: zod_1.z.string().email()
});
const resetPasswordSchema = zod_1.z.object({
    token: zod_1.z.string(),
    password: zod_1.z.string().min(8).max(100)
});
const generateTokens = (userId, email, role) => {
    const secret = process.env['JWT_SECRET'];
    const refreshSecret = process.env['JWT_REFRESH_SECRET'];
    if (!secret || !refreshSecret) {
        throw new Error('JWT secrets not configured');
    }
    const accessToken = jsonwebtoken_1.default.sign({ id: userId, email, role }, secret, { expiresIn: '7d' });
    const refreshToken = jsonwebtoken_1.default.sign({ id: userId, email }, refreshSecret, { expiresIn: '30d' });
    return { accessToken, refreshToken };
};
router.post('/register', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { name, email, password, role, phone } = registerSchema.parse(req.body);
    const existingUser = await database_1.prisma.user.findUnique({
        where: { email }
    });
    if (existingUser) {
        throw (0, errorHandler_2.createError)('User with this email already exists', 409);
    }
    const saltRounds = parseInt(process.env['BCRYPT_ROUNDS'] || '12');
    const passwordHash = await bcryptjs_1.default.hash(password, saltRounds);
    const user = await database_1.prisma.user.create({
        data: {
            name,
            email,
            passwordHash,
            role,
            phone: phone || null,
            isVerified: false
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            isVerified: true,
            createdAt: true
        }
    });
    const secret = process.env['JWT_SECRET'];
    if (!secret) {
        throw new Error('JWT secret not configured');
    }
    const verificationToken = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email }, secret, { expiresIn: '24h' });
    console.log('Verification token:', verificationToken);
    res.status(201).json({
        message: 'User registered successfully. Please check your email for verification.',
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            isVerified: user.isVerified
        }
    });
}));
router.post('/login', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);
    const user = await database_1.prisma.user.findUnique({
        where: { email }
    });
    if (!user) {
        throw (0, errorHandler_2.createError)('Invalid email or password', 401);
    }
    const isValidPassword = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!isValidPassword) {
        throw (0, errorHandler_2.createError)('Invalid email or password', 401);
    }
    if (!user.isVerified) {
        throw (0, errorHandler_2.createError)('Please verify your email address before logging in', 403);
    }
    const { accessToken, refreshToken } = generateTokens(user.id, user.email, user.role);
    res.json({
        message: 'Login successful',
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatarUrl: user.avatarUrl
        },
        tokens: {
            accessToken,
            refreshToken
        }
    });
}));
router.post('/verify-email', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { token } = verifyEmailSchema.parse(req.body);
    try {
        const secret = process.env['JWT_SECRET'];
        if (!secret) {
            throw new Error('JWT secret not configured');
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.userId }
        });
        if (!user) {
            throw (0, errorHandler_2.createError)('Invalid verification token', 400);
        }
        if (user.isVerified) {
            throw (0, errorHandler_2.createError)('Email already verified', 400);
        }
        await database_1.prisma.user.update({
            where: { id: user.id },
            data: { isVerified: true }
        });
        res.json({
            message: 'Email verified successfully. You can now log in.'
        });
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw (0, errorHandler_2.createError)('Invalid or expired verification token', 400);
        }
        throw error;
    }
}));
router.post('/forgot-password', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { email } = forgotPasswordSchema.parse(req.body);
    const user = await database_1.prisma.user.findUnique({
        where: { email }
    });
    if (!user) {
        res.json({
            message: 'If an account with that email exists, a password reset link has been sent.'
        });
        return;
    }
    const secret = process.env['JWT_SECRET'];
    if (!secret) {
        throw new Error('JWT secret not configured');
    }
    const resetToken = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email }, secret, { expiresIn: '1h' });
    console.log('Password reset token:', resetToken);
    res.json({
        message: 'If an account with that email exists, a password reset link has been sent.'
    });
}));
router.post('/reset-password', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { token, password } = resetPasswordSchema.parse(req.body);
    try {
        const secret = process.env['JWT_SECRET'];
        if (!secret) {
            throw new Error('JWT secret not configured');
        }
        const decoded = jsonwebtoken_1.default.verify(token, secret);
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.userId }
        });
        if (!user) {
            throw (0, errorHandler_2.createError)('Invalid reset token', 400);
        }
        const saltRounds = parseInt(process.env['BCRYPT_ROUNDS'] || '12');
        const passwordHash = await bcryptjs_1.default.hash(password, saltRounds);
        await database_1.prisma.user.update({
            where: { id: user.id },
            data: { passwordHash }
        });
        res.json({
            message: 'Password reset successfully. You can now log in with your new password.'
        });
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw (0, errorHandler_2.createError)('Invalid or expired reset token', 400);
        }
        throw error;
    }
}));
router.post('/refresh-token', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) {
        throw (0, errorHandler_2.createError)('Refresh token required', 400);
    }
    try {
        const refreshSecret = process.env['JWT_REFRESH_SECRET'];
        if (!refreshSecret) {
            throw new Error('JWT refresh secret not configured');
        }
        const decoded = jsonwebtoken_1.default.verify(refreshToken, refreshSecret);
        const user = await database_1.prisma.user.findUnique({
            where: { id: decoded.id }
        });
        if (!user) {
            throw (0, errorHandler_2.createError)('Invalid refresh token', 401);
        }
        const tokens = generateTokens(user.id, user.email, user.role);
        res.json({
            message: 'Token refreshed successfully',
            tokens
        });
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.default.JsonWebTokenError) {
            throw (0, errorHandler_2.createError)('Invalid or expired refresh token', 401);
        }
        throw error;
    }
}));
router.post('/logout', (_req, res) => {
    res.json({
        message: 'Logout successful. Please delete your tokens on the client side.'
    });
});
exports.default = router;
//# sourceMappingURL=auth.js.map