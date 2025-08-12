"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
const createReviewSchema = zod_1.z.object({
    venueId: zod_1.z.string(),
    rating: zod_1.z.number().min(1).max(5),
    comment: zod_1.z.string().min(10).max(1000).optional()
});
const updateReviewSchema = zod_1.z.object({
    rating: zod_1.z.number().min(1).max(5).optional(),
    comment: zod_1.z.string().min(10).max(1000).optional()
});
router.get('/venue/:venueId', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { venueId } = req.params;
    const { page = 1, limit = 10, rating } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { venueId: venueId };
    if (rating) {
        where.rating = parseInt(rating);
    }
    const [reviews, total] = await Promise.all([
        database_1.prisma.review.findMany({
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
        database_1.prisma.review.count({ where })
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
router.get('/my-reviews', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [reviews, total] = await Promise.all([
        database_1.prisma.review.findMany({
            where: { userId: req.user.id },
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
        database_1.prisma.review.count({ where: { userId: req.user.id } })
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
router.post('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { venueId, rating, comment } = createReviewSchema.parse(req.body);
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: venueId, isActive: true }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    const existingReview = await database_1.prisma.review.findUnique({
        where: {
            userId_venueId: {
                userId: req.user.id,
                venueId
            }
        }
    });
    if (existingReview) {
        throw (0, errorHandler_2.createError)('You have already reviewed this venue', 400);
    }
    const hasBooked = await database_1.prisma.booking.findFirst({
        where: {
            userId: req.user.id,
            court: {
                venueId
            },
            status: { in: ['CONFIRMED', 'COMPLETED'] }
        }
    });
    if (!hasBooked) {
        throw (0, errorHandler_2.createError)('You must have booked this venue before leaving a review', 400);
    }
    const review = await database_1.prisma.review.create({
        data: {
            userId: req.user.id,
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
router.put('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const updateData = updateReviewSchema.parse(req.body);
    const review = await database_1.prisma.review.findUnique({
        where: { id: id },
        select: {
            id: true,
            userId: true,
            venueId: true
        }
    });
    if (!review) {
        throw (0, errorHandler_2.createError)('Review not found', 404);
    }
    if (review.userId !== req.user.id) {
        throw (0, errorHandler_2.createError)('You can only update your own reviews', 403);
    }
    const filteredUpdateData = {};
    if (updateData.rating !== undefined)
        filteredUpdateData.rating = updateData.rating;
    if (updateData.comment !== undefined)
        filteredUpdateData.comment = updateData.comment;
    const updatedReview = await database_1.prisma.review.update({
        where: { id: id },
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
router.delete('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const review = await database_1.prisma.review.findUnique({
        where: { id: id },
        select: {
            id: true,
            userId: true
        }
    });
    if (!review) {
        throw (0, errorHandler_2.createError)('Review not found', 404);
    }
    if (review.userId !== req.user.id) {
        throw (0, errorHandler_2.createError)('You can only delete your own reviews', 403);
    }
    await database_1.prisma.review.delete({
        where: { id: id }
    });
    res.json({
        message: 'Review deleted successfully'
    });
}));
router.get('/venue/:venueId/stats', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { venueId } = req.params;
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: venueId, isActive: true }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    const [totalReviews, averageRating, ratingDistribution] = await Promise.all([
        database_1.prisma.review.count({ where: { venueId: venueId } }),
        database_1.prisma.review.aggregate({
            where: { venueId: venueId },
            _avg: { rating: true }
        }),
        database_1.prisma.review.groupBy({
            by: ['rating'],
            where: { venueId: venueId },
            _count: { rating: true }
        })
    ]);
    const distribution = Array.from({ length: 5 }, (_, i) => {
        const rating = i + 1;
        const count = ratingDistribution.find((d) => d.rating === rating)?._count.rating || 0;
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
exports.default = router;
//# sourceMappingURL=reviews.js.map