import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Validation schemas
const createReviewSchema = z.object({
  venueId: z.string(),
  rating: z.number().min(1).max(5),
  comment: z.string().min(10).max(1000).optional()
});

const updateReviewSchema = z.object({
  rating: z.number().min(1).max(5).optional(),
  comment: z.string().min(10).max(1000).optional()
});

// Get reviews for a venue
router.get('/venue/:venueId', asyncHandler(async (req: Request, res: Response) => {
  const { venueId } = req.params;
  const { page = 1, limit = 10, rating } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { venueId: venueId as string };
  if (rating) {
    where.rating = parseInt(rating as string);
  }

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit)
    }),
    prisma.review.count({ where })
  ]);

  res.json({
    reviews,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
}));

// Get user's reviews
router.get('/my-reviews', asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where: { userId: req.user!.id },
      include: {
        venue: {
          select: {
            id: true,
            name: true,
            city: true,
            state: true
          }
        }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: Number(limit)
    }),
    prisma.review.count({ where: { userId: req.user!.id } })
  ]);

  res.json({
    reviews,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / Number(limit))
    }
  });
}));

// Create a new review
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const { venueId, rating, comment } = createReviewSchema.parse(req.body);

  // Check if venue exists
  const venue = await prisma.venue.findUnique({
    where: { id: venueId, isActive: true }
  });

  if (!venue) {
    throw createError('Venue not found', 404);
  }

  // Check if user has already reviewed this venue
  const existingReview = await prisma.review.findUnique({
    where: {
      userId_venueId: {
        userId: req.user!.id,
        venueId
      }
    }
  });

  if (existingReview) {
    throw createError('You have already reviewed this venue', 400);
  }

  // Check if user has booked this venue (optional validation)
  const hasBooked = await prisma.booking.findFirst({
    where: {
      userId: req.user!.id,
      court: {
        venueId
      },
      status: { in: ['CONFIRMED', 'COMPLETED'] }
    }
  });

  if (!hasBooked) {
    throw createError('You must have booked this venue before leaving a review', 400);
  }

  // Create review
  const review = await prisma.review.create({
    data: {
      userId: req.user!.id,
      venueId,
      rating,
      comment: comment || null
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true
        }
      },
      venue: {
        select: {
          id: true,
          name: true,
          city: true
        }
      }
    }
  });

  res.status(201).json({
    message: 'Review created successfully',
    review
  });
}));

// Update user's review
router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = updateReviewSchema.parse(req.body);

  const review = await prisma.review.findUnique({
    where: { id: id as string },
    select: {
      id: true,
      userId: true,
      venueId: true
    }
  });

  if (!review) {
    throw createError('Review not found', 404);
  }

  // Check if user owns the review
  if (review.userId !== req.user!.id) {
    throw createError('You can only update your own reviews', 403);
  }

  // Filter out undefined values
  const filteredUpdateData: any = {};
  if (updateData.rating !== undefined) filteredUpdateData.rating = updateData.rating;
  if (updateData.comment !== undefined) filteredUpdateData.comment = updateData.comment;

  const updatedReview = await prisma.review.update({
    where: { id: id as string },
    data: filteredUpdateData,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          avatarUrl: true
        }
      },
      venue: {
        select: {
          id: true,
          name: true,
          city: true
        }
      }
    }
  });

  res.json({
    message: 'Review updated successfully',
    review: updatedReview
  });
}));

// Delete user's review
router.delete('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const review = await prisma.review.findUnique({
    where: { id: id as string },
    select: {
      id: true,
      userId: true
    }
  });

  if (!review) {
    throw createError('Review not found', 404);
  }

  // Check if user owns the review
  if (review.userId !== req.user!.id) {
    throw createError('You can only delete your own reviews', 403);
  }

  await prisma.review.delete({
    where: { id: id as string }
  });

  res.json({
    message: 'Review deleted successfully'
  });
}));

// Get review statistics for a venue
router.get('/venue/:venueId/stats', asyncHandler(async (req: Request, res: Response) => {
  const { venueId } = req.params;

  // Check if venue exists
  const venue = await prisma.venue.findUnique({
    where: { id: venueId as string, isActive: true }
  });

  if (!venue) {
    throw createError('Venue not found', 404);
  }

  // Get review statistics
  const [totalReviews, averageRating, ratingDistribution] = await Promise.all([
    prisma.review.count({ where: { venueId: venueId as string } }),
    prisma.review.aggregate({
      where: { venueId: venueId as string },
      _avg: { rating: true }
    }),
    prisma.review.groupBy({
      by: ['rating'],
      where: { venueId: venueId as string },
      _count: { rating: true }
    })
  ]);

  // Calculate rating distribution
  const distribution = Array.from({ length: 5 }, (_, i) => {
    const rating = i + 1;
    const count = ratingDistribution.find((d: any) => d.rating === rating)?._count.rating || 0;
    return {
      rating,
      count,
      percentage: totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0
    };
  });

  res.json({
    venueId,
    totalReviews,
    averageRating: Math.round((averageRating._avg.rating || 0) * 10) / 10,
    ratingDistribution: distribution
  });
}));

export default router; 