"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
const createMatchSchema = zod_1.z.object({
    venueId: zod_1.z.string(),
    title: zod_1.z.string().min(5).max(255),
    description: zod_1.z.string().optional(),
    sportType: zod_1.z.enum(['badminton', 'tennis', 'football', 'cricket', 'basketball', 'squash']),
    matchDate: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
    endTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
    maxParticipants: zod_1.z.number().min(2).max(50).optional(),
    entryFee: zod_1.z.number().min(0).default(0),
    skillLevel: zod_1.z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL']).default('ALL')
});
const updateMatchSchema = createMatchSchema.partial();
const matchFilterSchema = zod_1.z.object({
    sportType: zod_1.z.string().optional(),
    city: zod_1.z.string().optional(),
    skillLevel: zod_1.z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL']).optional(),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    status: zod_1.z.enum(['OPEN', 'FULL', 'CANCELLED', 'COMPLETED']).optional(),
    page: zod_1.z.number().min(1).default(1),
    limit: zod_1.z.number().min(1).max(50).default(10)
});
router.get('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const filters = matchFilterSchema.parse(req.query);
    const { page, limit, ...searchFilters } = filters;
    const skip = (page - 1) * limit;
    const where = {};
    if (searchFilters.sportType) {
        where.sportType = searchFilters.sportType;
    }
    if (searchFilters.skillLevel && searchFilters.skillLevel !== 'ALL') {
        where.skillLevel = searchFilters.skillLevel;
    }
    if (searchFilters.date) {
        where.matchDate = new Date(searchFilters.date);
    }
    if (searchFilters.status) {
        where.status = searchFilters.status;
    }
    const [matches, total] = await Promise.all([
        database_1.prisma.communityMatch.findMany({
            where,
            include: {
                organizer: {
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
                        address: true,
                        city: true,
                        state: true
                    }
                },
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                avatarUrl: true
                            }
                        }
                    }
                },
                _count: {
                    select: {
                        participants: true
                    }
                }
            },
            orderBy: { matchDate: 'asc' },
            skip,
            take: limit
        }),
        database_1.prisma.communityMatch.count({ where })
    ]);
    const matchesWithCount = matches.map((match) => ({
        ...match,
        currentParticipants: match._count.participants
    }));
    res.json({
        matches: matchesWithCount,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
            hasNext: page < Math.ceil(total / limit),
            hasPrev: page > 1
        }
    });
}));
router.get('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const match = await database_1.prisma.communityMatch.findUnique({
        where: { id: id },
        include: {
            organizer: {
                select: {
                    id: true,
                    name: true,
                    email: true,
                    avatarUrl: true
                }
            },
            venue: {
                select: {
                    id: true,
                    name: true,
                    address: true,
                    city: true,
                    state: true,
                    amenities: true
                }
            },
            participants: {
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            avatarUrl: true
                        }
                    }
                },
                orderBy: { joinedAt: 'asc' }
            }
        }
    });
    if (!match) {
        throw (0, errorHandler_2.createError)('Match not found', 404);
    }
    res.json({ match });
}));
router.post('/', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const matchData = createMatchSchema.parse(req.body);
    const venue = await database_1.prisma.venue.findUnique({
        where: { id: matchData.venueId }
    });
    if (!venue) {
        throw (0, errorHandler_2.createError)('Venue not found', 404);
    }
    const matchDate = new Date(matchData.matchDate);
    if (matchDate <= new Date()) {
        throw (0, errorHandler_2.createError)('Match date must be in the future', 400);
    }
    const startTime = new Date(`2000-01-01T${matchData.startTime}`);
    const endTime = new Date(`2000-01-01T${matchData.endTime}`);
    if (startTime >= endTime) {
        throw (0, errorHandler_2.createError)('End time must be after start time', 400);
    }
    const match = await database_1.prisma.communityMatch.create({
        data: {
            ...matchData,
            organizerId: req.user.id,
            matchDate,
            startTime,
            endTime,
            description: matchData.description || null,
            maxParticipants: matchData.maxParticipants || null
        },
        include: {
            organizer: {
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
                    address: true,
                    city: true
                }
            }
        }
    });
    res.status(201).json({
        message: 'Match created successfully',
        match
    });
}));
router.put('/:id', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const updateData = updateMatchSchema.parse(req.body);
    const match = await database_1.prisma.communityMatch.findUnique({
        where: { id: id },
        select: {
            id: true,
            organizerId: true,
            status: true,
            currentParticipants: true
        }
    });
    if (!match) {
        throw (0, errorHandler_2.createError)('Match not found', 404);
    }
    if (match.organizerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw (0, errorHandler_2.createError)('Only the organizer can update this match', 403);
    }
    if (match.status === 'COMPLETED' || match.status === 'CANCELLED') {
        throw (0, errorHandler_2.createError)('Cannot update completed or cancelled matches', 400);
    }
    if (updateData.maxParticipants && updateData.maxParticipants < match.currentParticipants) {
        throw (0, errorHandler_2.createError)('Cannot reduce max participants below current participant count', 400);
    }
    const filteredUpdateData = {};
    Object.entries(updateData).forEach(([key, value]) => {
        if (value !== undefined) {
            filteredUpdateData[key] = value;
        }
    });
    const updatedMatch = await database_1.prisma.communityMatch.update({
        where: { id: id },
        data: filteredUpdateData,
        include: {
            organizer: {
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
                    address: true,
                    city: true
                }
            }
        }
    });
    res.json({
        message: 'Match updated successfully',
        match: updatedMatch
    });
}));
router.post('/:id/join', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const match = await database_1.prisma.communityMatch.findUnique({
        where: { id: id },
        include: {
            participants: {
                where: { userId: req.user.id }
            }
        }
    });
    if (!match) {
        throw (0, errorHandler_2.createError)('Match not found', 404);
    }
    if (match.status !== 'OPEN') {
        throw (0, errorHandler_2.createError)('Match is not open for registration', 400);
    }
    if (match.participants.length > 0) {
        throw (0, errorHandler_2.createError)('You are already registered for this match', 400);
    }
    if (match.maxParticipants && match.currentParticipants >= match.maxParticipants) {
        throw (0, errorHandler_2.createError)('Match is full', 400);
    }
    await database_1.prisma.matchParticipant.create({
        data: {
            matchId: id,
            userId: req.user.id,
            status: 'REGISTERED'
        }
    });
    await database_1.prisma.communityMatch.update({
        where: { id: id },
        data: {
            currentParticipants: {
                increment: 1
            },
            status: match.maxParticipants && match.currentParticipants + 1 >= match.maxParticipants
                ? 'FULL'
                : 'OPEN'
        }
    });
    res.json({
        message: 'Successfully joined the match'
    });
}));
router.post('/:id/leave', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const match = await database_1.prisma.communityMatch.findUnique({
        where: { id: id },
        include: {
            participants: {
                where: { userId: req.user.id }
            }
        }
    });
    if (!match) {
        throw (0, errorHandler_2.createError)('Match not found', 404);
    }
    if (match.participants.length === 0) {
        throw (0, errorHandler_2.createError)('You are not registered for this match', 400);
    }
    await database_1.prisma.matchParticipant.delete({
        where: {
            matchId_userId: {
                matchId: id,
                userId: req.user.id
            }
        }
    });
    await database_1.prisma.communityMatch.update({
        where: { id: id },
        data: {
            currentParticipants: {
                decrement: 1
            },
            status: 'OPEN'
        }
    });
    res.json({
        message: 'Successfully left the match'
    });
}));
router.post('/:id/cancel', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const match = await database_1.prisma.communityMatch.findUnique({
        where: { id: id },
        select: {
            id: true,
            organizerId: true,
            status: true,
            matchDate: true
        }
    });
    if (!match) {
        throw (0, errorHandler_2.createError)('Match not found', 404);
    }
    if (match.organizerId !== req.user.id && req.user.role !== 'ADMIN') {
        throw (0, errorHandler_2.createError)('Only the organizer can cancel this match', 403);
    }
    if (match.status === 'COMPLETED') {
        throw (0, errorHandler_2.createError)('Cannot cancel completed matches', 400);
    }
    await database_1.prisma.communityMatch.update({
        where: { id: id },
        data: { status: 'CANCELLED' }
    });
    res.json({
        message: 'Match cancelled successfully'
    });
}));
exports.default = router;
//# sourceMappingURL=matches.js.map