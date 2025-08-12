"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const redis_1 = require("../config/redis");
const router = (0, express_1.Router)();
const createVenueSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(255),
    description: zod_1.z.string().optional(),
    address: zod_1.z.string().min(1),
    city: zod_1.z.string().min(1),
    state: zod_1.z.string().min(1),
    zipCode: zod_1.z.string().optional(),
    latitude: zod_1.z.number().min(-90).max(90).optional(),
    longitude: zod_1.z.number().min(-180).max(180).optional(),
    sportTypes: zod_1.z.array(zod_1.z.enum(['badminton', 'tennis', 'football', 'cricket', 'basketball', 'squash'])),
    amenities: zod_1.z.array(zod_1.z.string()).optional(),
    openingHours: zod_1.z.record(zod_1.z.object({
        open: zod_1.z.string(),
        close: zod_1.z.string()
    })).optional(),
    pricingRules: zod_1.z.object({
        peakHourRate: zod_1.z.number().positive(),
        offPeakRate: zod_1.z.number().positive(),
        currency: zod_1.z.string().default('INR')
    }).optional(),
    images: zod_1.z.array(zod_1.z.string().url()).optional()
});
const updateVenueSchema = createVenueSchema.partial();
const venueFilterSchema = zod_1.z.object({
    sportType: zod_1.z.string().optional(),
    city: zod_1.z.string().optional(),
    amenities: zod_1.z.array(zod_1.z.string()).optional(),
    minPrice: zod_1.z.number().positive().optional(),
    maxPrice: zod_1.z.number().positive().optional(),
    rating: zod_1.z.number().min(1).max(5).optional(),
    page: zod_1.z.number().min(1).default(1),
    limit: zod_1.z.number().min(1).max(50).default(10),
    sortBy: zod_1.z.enum(['name', 'rating', 'price', 'distance']).default('name'),
    sortOrder: zod_1.z.enum(['asc', 'desc']).default('asc')
});
router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const filters = venueFilterSchema.parse(req.query);
    const cacheKey = `venues:${JSON.stringify(filters)}`;
    const cached = await (0, redis_1.getCache)(cacheKey);
    if (cached) {
        return res.json(cached);
    }
    const { page, limit, sortBy, sortOrder, ...searchFilters } = filters;
    const skip = (page - 1) * limit;
    const where = { isActive: true };
    if (searchFilters.sportType) {
        where.sportTypes = { has: searchFilters.sportType };
    }
    if (searchFilters.city) {
        where.city = { contains: searchFilters.city, mode: 'insensitive' };
    }
    if (searchFilters.amenities && searchFilters.amenities.length > 0) {
        where.amenities = { hasEvery: searchFilters.amenities };
    }
    const orderBy = {};
    if (sortBy === 'rating') {
        orderBy.reviews = { _count: sortOrder };
    }
    else if (sortBy === 'price') {
        orderBy.pricingRules = sortOrder;
    }
    else {
        orderBy[sortBy] = sortOrder;
    }
    const [venues, total] = await Promise.all([
        database_1.prisma.venue.findMany({
            where,
            include: {
                courts: {
                    select: {
                        id: true,
                        name: true,
                        sportType: true,
                        isAvailable: true
                    }
                },
                reviews: {
                    select: {
                        rating: true
                    }
                },
                _count: {
                    select: {
                        reviews: true
                    }
                }
            },
            orderBy,
            skip,
            take: limit
        }),
        database_1.prisma.venue.count({ where })
    ]);
    const venuesWithRating = venues.map((venue) => {
        const avgRating = venue.reviews.length > 0
            ? venue.reviews.reduce((sum, review) => sum + review.rating, 0) / venue.reviews.length
            : 0;
        return {
            ...venue,
            averageRating: Math.round(avgRating * 10) / 10,
            reviewCount: venue._count.reviews
        };
    });
    const result = {
        venues: venuesWithRating,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
            hasNext: page < Math.ceil(total / limit),
            hasPrev: page > 1
        }
    };
    await (0, redis_1.setCache)(cacheKey, result, 900);
    return res.json(result);
}));
router.get('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: id, isActive: true },
        include: {
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            },
            courts: {
                include: {
                    timeSlots: {
                        where: {
                            date: { gte: new Date() },
                            isAvailable: true
                        },
                        orderBy: { date: 'asc' }
                    }
                }
            },
            reviews: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true
                        }
                    }
                },
                orderBy: { createdAt: 'desc' }
            },
            _count: {
                select: {
                    reviews: true,
                    courts: true
                }
            }
        }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    const avgRating = venue.reviews.length > 0
        ? venue.reviews.reduce((sum, review) => sum + review.rating, 0) / venue.reviews.length
        : 0;
    const result = {
        ...venue,
        averageRating: Math.round(avgRating * 10) / 10
    };
    res.json(result);
}));
router.post('/', auth_1.requireOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const venueData = createVenueSchema.parse(req.body);
    const filteredVenueData = {};
    Object.entries(venueData).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredVenueData[key] = value;
        }
    });
    const venue = await database_1.prisma.venue.create({
        data: {
            ...filteredVenueData,
            ownerId: req.user.id
        },
        include: {
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });
    await (0, redis_1.clearCachePattern)('venues:*');
    res.status(201).json({
        message: 'Venue created successfully',
        venue
    });
}));
router.put('/:id', auth_1.requireOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const updateData = updateVenueSchema.parse(req.body);
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: id },
        select: { ownerId: true }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    const filteredUpdateData = {};
    Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredUpdateData[key] = value;
        }
    });
    const updatedVenue = await database_1.prisma.venue.update({
        where: { id: id },
        data: filteredUpdateData,
        include: {
            owner: {
                select: {
                    id: true,
                    name: true,
                    email: true
                }
            }
        }
    });
    await (0, redis_1.clearCachePattern)('venues:*');
    res.json({
        message: 'Venue updated successfully',
        venue: updatedVenue
    });
}));
router.delete('/:id', auth_1.requireOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: id },
        select: { ownerId: true }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    await database_1.prisma.venue.update({
        where: { id: id },
        data: { isActive: false }
    });
    await (0, redis_1.clearCachePattern)('venues:*');
    res.json({
        message: 'Venue deleted successfully'
    });
}));
router.get('/search/nearby', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { latitude, longitude, radius = 10, sportType } = req.query;
    if (!latitude || !longitude) {
        throw (0, errorHandler_2.createError)('Latitude and longitude are required', 400);
    }
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const radiusKm = parseFloat(radius);
    const venues = await database_1.prisma.venue.findMany({
        where: {
            isActive: true,
            latitude: {
                gte: lat - (radiusKm / 111),
                lte: lat + (radiusKm / 111)
            },
            longitude: {
                gte: lng - (radiusKm / 111),
                lte: lng + (radiusKm / 111)
            },
            ...(sportType && { sportTypes: { has: sportType } })
        },
        include: {
            courts: {
                select: {
                    id: true,
                    name: true,
                    sportType: true
                }
            },
            reviews: {
                select: { rating: true }
            }
        }
    });
    const venuesWithDistance = venues.map((venue) => {
        const distance = Math.sqrt(Math.pow(Number(venue.latitude || 0) - lat, 2) +
            Math.pow(Number(venue.longitude || 0) - lng, 2)) * 111;
        const avgRating = venue.reviews.length > 0
            ? venue.reviews.reduce((sum, review) => sum + review.rating, 0) / venue.reviews.length
            : 0;
        return {
            ...venue,
            distance: Math.round(distance * 100) / 100,
            averageRating: Math.round(avgRating * 10) / 10
        };
    });
    venuesWithDistance.sort((a, b) => a.distance - b.distance);
    res.json({
        venues: venuesWithDistance,
        searchLocation: { latitude: lat, longitude: lng },
        radius: radiusKm
    });
}));
exports.default = router;
//# sourceMappingURL=venues.js.map