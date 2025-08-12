"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.get('/analytics', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const [totalUsers, totalVenues, totalBookings, totalMatches, newUsers, newVenues, newBookings, newMatches] = await Promise.all([
        database_1.prisma.user.count(),
        database_1.prisma.venue.count({ where: { isActive: true } }),
        database_1.prisma.booking.count(),
        database_1.prisma.communityMatch.count(),
        database_1.prisma.user.count({ where: { createdAt: { gte: startDate } } }),
        database_1.prisma.venue.count({ where: { createdAt: { gte: startDate }, isActive: true } }),
        database_1.prisma.booking.count({ where: { createdAt: { gte: startDate } } }),
        database_1.prisma.communityMatch.count({ where: { createdAt: { gte: startDate } } })
    ]);
    const revenueData = await database_1.prisma.booking.aggregate({
        where: {
            createdAt: { gte: startDate },
            paymentStatus: 'PAID'
        },
        _sum: {
            totalAmount: true
        }
    });
    const popularSports = await database_1.prisma.venue.groupBy({
        by: ['sportTypes'],
        _count: {
            sportTypes: true
        },
        orderBy: {
            _count: {
                sportTypes: 'desc'
            }
        },
        take: 5
    });
    const topVenues = await database_1.prisma.venue.findMany({
        where: { isActive: true },
        include: {
            _count: {
                select: {
                    reviews: true,
                    courts: true
                }
            }
        },
        orderBy: {
            reviews: {
                _count: 'desc'
            }
        },
        take: 10
    });
    const userGrowth = await database_1.prisma.user.groupBy({
        by: ['createdAt'],
        _count: {
            id: true
        },
        where: {
            createdAt: { gte: startDate }
        },
        orderBy: {
            createdAt: 'asc'
        }
    });
    res.json({
        overview: {
            totalUsers,
            totalVenues,
            totalBookings,
            totalMatches,
            newUsers,
            newVenues,
            newBookings,
            newMatches
        },
        revenue: {
            total: revenueData._sum.totalAmount || 0,
            period: `${days} days`
        },
        popularSports: popularSports.map((sport) => ({
            sportTypes: sport.sportTypes,
            count: sport._count.sportTypes
        })),
        topVenues: topVenues.map((venue) => ({
            id: venue.id,
            name: venue.name,
            city: venue.city,
            reviewCount: venue._count.reviews,
            courtCount: venue._count.courts
        })),
        userGrowth: userGrowth.map((day) => ({
            date: day.createdAt,
            newUsers: day._count.id
        }))
    });
}));
router.get('/users', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { page = 1, limit = 20, role, search } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (role)
        where.role = role;
    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } }
        ];
    }
    const [users, total] = await Promise.all([
        database_1.prisma.user.findMany({
            where,
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                isVerified: true,
                createdAt: true,
                _count: {
                    select: {
                        bookings: true,
                        ownedVenues: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: Number(limit)
        }),
        database_1.prisma.user.count({ where })
    ]);
    res.json({
        users: users.map((user) => ({
            ...user,
            bookingCount: user._count.bookings,
            venueCount: user._count.ownedVenues
        })),
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
        }
    });
}));
router.get('/venues', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { page = 1, limit = 20, status, city } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (status === 'active')
        where.isActive = true;
    if (status === 'inactive')
        where.isActive = false;
    if (city)
        where.city = { contains: city, mode: 'insensitive' };
    const [venues, total] = await Promise.all([
        database_1.prisma.venue.findMany({
            where,
            include: {
                owner: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                _count: {
                    select: {
                        courts: true,
                        reviews: true
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: Number(limit)
        }),
        database_1.prisma.venue.count({ where })
    ]);
    res.json({
        venues: venues.map((venue) => ({
            ...venue,
            courtCount: venue._count.courts,
            reviewCount: venue._count.reviews
        })),
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
        }
    });
}));
router.get('/bookings', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { page = 1, limit = 20, status, date } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = {};
    if (status)
        where.status = status;
    if (date)
        where.bookingDate = new Date(date);
    const [bookings, total] = await Promise.all([
        database_1.prisma.booking.findMany({
            where,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                },
                court: {
                    include: {
                        venue: {
                            select: {
                                id: true,
                                name: true,
                                city: true
                            }
                        }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            skip,
            take: Number(limit)
        }),
        database_1.prisma.booking.count({ where })
    ]);
    res.json({
        bookings,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
        }
    });
}));
router.get('/revenue', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { period = '30' } = req.query;
    const days = parseInt(period);
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const revenueByDate = await database_1.prisma.booking.groupBy({
        by: ['bookingDate'],
        where: {
            bookingDate: { gte: startDate },
            paymentStatus: 'PAID'
        },
        _sum: {
            totalAmount: true
        },
        _count: {
            id: true
        },
        orderBy: {
            bookingDate: 'asc'
        }
    });
    const revenueByVenue = await database_1.prisma.booking.groupBy({
        by: ['courtId'],
        where: {
            createdAt: { gte: startDate },
            paymentStatus: 'PAID'
        },
        _sum: {
            totalAmount: true
        },
        _count: {
            id: true
        }
    });
    const venueRevenue = await Promise.all(revenueByVenue.map(async (item) => {
        const court = await database_1.prisma.court.findUnique({
            where: { id: item.courtId },
            include: {
                venue: {
                    select: {
                        id: true,
                        name: true,
                        city: true
                    }
                }
            }
        });
        return {
            venueId: court?.venue.id,
            venueName: court?.venue.name,
            city: court?.venue.city,
            revenue: Number(item._sum.totalAmount || 0),
            bookingCount: item._count.id
        };
    }));
    const totalRevenue = revenueByDate.reduce((sum, item) => sum + Number(item._sum.totalAmount || 0), 0);
    const totalBookings = revenueByDate.reduce((sum, item) => sum + item._count.id, 0);
    res.json({
        period: `${days} days`,
        totalRevenue,
        totalBookings,
        averageRevenue: totalBookings > 0 ? totalRevenue / totalBookings : 0,
        revenueByDate: revenueByDate.map((item) => ({
            date: item.bookingDate,
            revenue: Number(item._sum.totalAmount || 0),
            bookings: item._count.id
        })),
        revenueByVenue: venueRevenue.sort((a, b) => b.revenue - a.revenue)
    });
}));
router.put('/users/:id/role', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { role } = req.body;
    if (!['PLAYER', 'OWNER', 'ADMIN'].includes(role)) {
        throw new Error('Invalid role');
    }
    const user = await database_1.prisma.user.update({
        where: { id: id },
        data: { role },
        select: {
            id: true,
            name: true,
            email: true,
            role: true
        }
    });
    res.json({
        message: 'User role updated successfully',
        user
    });
}));
router.put('/venues/:id/status', auth_1.requireAdmin, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const { isActive } = req.body;
    const venue = await database_1.prisma.venue.update({
        where: { id: id },
        data: { isActive },
        select: {
            id: true,
            name: true,
            isActive: true
        }
    });
    res.json({
        message: `Venue ${isActive ? 'activated' : 'deactivated'} successfully`,
        venue
    });
}));
exports.default = router;
//# sourceMappingURL=admin.js.map