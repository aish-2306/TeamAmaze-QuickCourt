import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Validation schemas
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  role: z.enum(['PLAYER', 'OWNER']).default('PLAYER'),
  phone: z.string().optional()
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

const verifyEmailSchema = z.object({
  token: z.string()
});

const forgotPasswordSchema = z.object({
  email: z.string().email()
});

const resetPasswordSchema = z.object({
  token: z.string(),
  password: z.string().min(8).max(100)
});

// Generate JWT tokens
const generateTokens = (userId: string, email: string, role: string) => {
  const secret = process.env['JWT_SECRET'];
  const refreshSecret = process.env['JWT_REFRESH_SECRET'];
  
  if (!secret || !refreshSecret) {
    throw new Error('JWT secrets not configured');
  }

  const accessToken = jwt.sign(
    { id: userId, email, role },
    secret,
    { expiresIn: '7d' }
  );

  const refreshToken = jwt.sign(
    { id: userId, email },
    refreshSecret,
    { expiresIn: '30d' }
  );

  return { accessToken, refreshToken };
};

// Register new user
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, role, phone } = registerSchema.parse(req.body);

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw createError('User with this email already exists', 409);
  }

  // Hash password
  const saltRounds = parseInt(process.env['BCRYPT_ROUNDS'] || '12');
  const passwordHash = await bcrypt.hash(password, saltRounds);

  // Create user
  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role,
      phone: phone || null,
      isVerified: false // Email verification required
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

  // Generate verification token (in production, send email)
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    throw new Error('JWT secret not configured');
  }
  
  const verificationToken = jwt.sign(
    { userId: user.id, email: user.email },
    secret,
    { expiresIn: '24h' }
  );

  // TODO: Send verification email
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

// Login user
router.post('/login', asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = loginSchema.parse(req.body);

  // Find user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw createError('Invalid email or password', 401);
  }

  // Check password
  const isValidPassword = await bcrypt.compare(password, user.passwordHash);
  if (!isValidPassword) {
    throw createError('Invalid email or password', 401);
  }

  // Check if account is verified
  if (!user.isVerified) {
    throw createError('Please verify your email address before logging in', 403);
  }

  // Generate tokens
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

// Verify email
router.post('/verify-email', asyncHandler(async (req: Request, res: Response) => {
  const { token } = verifyEmailSchema.parse(req.body);

  try {
    const secret = process.env['JWT_SECRET'];
    if (!secret) {
      throw new Error('JWT secret not configured');
    }
    
    const decoded = jwt.verify(token, secret) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      throw createError('Invalid verification token', 400);
    }

    if (user.isVerified) {
      throw createError('Email already verified', 400);
    }

    // Mark user as verified
    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true }
    });

    res.json({
      message: 'Email verified successfully. You can now log in.'
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw createError('Invalid or expired verification token', 400);
    }
    throw error;
  }
}));

// Forgot password
router.post('/forgot-password', asyncHandler(async (req: Request, res: Response) => {
  const { email } = forgotPasswordSchema.parse(req.body);

  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    // Don't reveal if user exists or not
    res.json({
      message: 'If an account with that email exists, a password reset link has been sent.'
    });
    return;
  }

  // Generate reset token
  const secret = process.env['JWT_SECRET'];
  if (!secret) {
    throw new Error('JWT secret not configured');
  }
  
  const resetToken = jwt.sign(
    { userId: user.id, email: user.email },
    secret,
    { expiresIn: '1h' }
  );

  // TODO: Send reset email
  console.log('Password reset token:', resetToken);

  res.json({
    message: 'If an account with that email exists, a password reset link has been sent.'
  });
}));

// Reset password
router.post('/reset-password', asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = resetPasswordSchema.parse(req.body);

  try {
    const secret = process.env['JWT_SECRET'];
    if (!secret) {
      throw new Error('JWT secret not configured');
    }
    
    const decoded = jwt.verify(token, secret) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user) {
      throw createError('Invalid reset token', 400);
    }

    // Hash new password
    const saltRounds = parseInt(process.env['BCRYPT_ROUNDS'] || '12');
    const passwordHash = await bcrypt.hash(password, saltRounds);

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    });

    res.json({
      message: 'Password reset successfully. You can now log in with your new password.'
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw createError('Invalid or expired reset token', 400);
    }
    throw error;
  }
}));

// Refresh token
router.post('/refresh-token', asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw createError('Refresh token required', 400);
  }

  try {
    const refreshSecret = process.env['JWT_REFRESH_SECRET'];
    if (!refreshSecret) {
      throw new Error('JWT refresh secret not configured');
    }
    
    const decoded = jwt.verify(refreshToken, refreshSecret) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.id }
    });

    if (!user) {
      throw createError('Invalid refresh token', 401);
    }

    // Generate new tokens
    const tokens = generateTokens(user.id, user.email, user.role);

    res.json({
      message: 'Token refreshed successfully',
      tokens
    });
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      throw createError('Invalid or expired refresh token', 401);
    }
    throw error;
  }
}));

// Logout (client should delete tokens)
router.post('/logout', (_req: Request, res: Response) => {
  res.json({
    message: 'Logout successful. Please delete your tokens on the client side.'
  });
});

export default router; 