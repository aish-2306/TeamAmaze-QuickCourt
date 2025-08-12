import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Validation schemas
const updateProfileSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  phone: z.string().optional(),
  avatarUrl: z.string().url().optional()
});

// Get user profile
router.get('/profile', asyncHandler(async (req: Request, res: Response) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user!.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatarUrl: true,
      isVerified: true,
      createdAt: true,
      updatedAt: true
    }
  });

  if (!user) {
    throw createError('User not found', 404);
  }

  res.json({ user });
}));

// Update user profile
router.put('/profile', asyncHandler(async (req: Request, res: Response) => {
  const updateData = updateProfileSchema.parse(req.body);

  // Filter out undefined values
  const filteredUpdateData: any = {};
  if (updateData.name !== undefined) filteredUpdateData.name = updateData.name;
  if (updateData.phone !== undefined) filteredUpdateData.phone = updateData.phone;
  if (updateData.avatarUrl !== undefined) filteredUpdateData.avatarUrl = updateData.avatarUrl;

  const updatedUser = await prisma.user.update({
    where: { id: req.user!.id },
    data: filteredUpdateData,
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      avatarUrl: true,
      isVerified: true,
      updatedAt: true
    }
  });

  res.json({
    message: 'Profile updated successfully',
    user: updatedUser
  });
}));

// Get user's venues (for owners)
router.get('/my-venues', asyncHandler(async (req: Request, res: Response) => {
  if (req.user!.role !== 'OWNER' && req.user!.role !== 'ADMIN') {
    throw createError('Only venue owners can access this resource', 403);
  }

  const venues = await prisma.venue.findMany({
    where: { ownerId: req.user!.id },
    include: {
      courts: {
        select: {
          id: true,
          name: true,
          sportType: true,
          isAvailable: true
        }
      },
      _count: {
        select: {
          courts: true,
          reviews: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({ venues });
}));

// Get user's notifications
router.get('/notifications', asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 20, unreadOnly = false } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { userId: req.user!.id };
  if (unreadOnly === 'true') {
    where.isRead = false;
  }

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit)
    }),
    prisma.notification.count({ where })
  ]);

  res.json({
    notifications,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
}));

// Mark notification as read
router.put('/notifications/:id/read', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const notification = await prisma.notification.findUnique({
    where: { id: id as string }
  });

  if (!notification) {
    throw createError('Notification not found', 404);
  }

  if (notification.userId !== req.user!.id) {
    throw createError('Access denied', 403);
  }

  await prisma.notification.update({
    where: { id: id as string },
    data: { isRead: true }
  });

  res.json({
    message: 'Notification marked as read'
  });
}));

// Mark all notifications as read
router.put('/notifications/read-all', asyncHandler(async (req: Request, res: Response) => {
  await prisma.notification.updateMany({
    where: { 
      userId: req.user!.id,
      isRead: false
    },
    data: { isRead: true }
  });

  res.json({
    message: 'All notifications marked as read'
  });
}));

export default router; 