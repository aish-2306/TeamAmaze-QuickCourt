import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';

// Extend Express Request interface to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
      };
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        error: 'Access token required',
        message: 'Please provide a valid authentication token'
      });
      return;
    }

    const decoded = jwt.verify(token, process.env['JWT_SECRET']!) as any;
    
    // Verify user still exists in database
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, isVerified: true }
    });

    if (!user) {
      res.status(401).json({
        error: 'Invalid token',
        message: 'User no longer exists'
      });
      return;
    }

    if (!user.isVerified) {
      res.status(403).json({
        error: 'Account not verified',
        message: 'Please verify your email address before accessing this resource'
      });
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      res.status(403).json({
        error: 'Invalid token',
        message: 'Token is invalid or expired'
      });
      return;
    }
    
    res.status(500).json({
      error: 'Authentication error',
      message: 'An error occurred during authentication'
    });
    return;
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: 'Insufficient permissions',
        message: 'You do not have permission to access this resource'
      });
      return;
    }

    next();
  };
};

export const requireOwner = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
      return;
    }

    if (req.user.role === 'ADMIN') {
      next();
      return; // Admins can access everything
    }

    if (req.user.role !== 'OWNER') {
      res.status(403).json({
        error: 'Owner access required',
        message: 'Only venue owners can access this resource'
      });
      return;
    }

    // Check if user owns the venue (if venueId is in params)
    if (req.params['venueId']) {
      const venue = await prisma.venue.findUnique({
        where: { id: req.params['venueId'] },
        select: { ownerId: true }
      });

      if (!venue) {
        res.status(404).json({
          error: 'Venue not found',
          message: 'The specified venue does not exist'
        });
        return;
      }

      if (venue.ownerId !== req.user.id) {
        res.status(403).json({
          error: 'Access denied',
          message: 'You can only manage your own venues'
        });
        return;
      }
    }

    next();
  } catch (error) {
    res.status(500).json({
      error: 'Authorization error',
      message: 'An error occurred during authorization'
    });
    return;
  }
};

export const requireAdmin = requireRole(['ADMIN']);
export const requireOwnerOrAdmin = requireRole(['OWNER', 'ADMIN']);
export const requirePlayerOrOwner = requireRole(['PLAYER', 'OWNER']); 