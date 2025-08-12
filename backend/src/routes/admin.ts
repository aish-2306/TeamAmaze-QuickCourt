import { Router, Request, Response } from 'express';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin } from '../middleware/auth';

const router = Router();

// Get overall analytics
router.get('/analytics', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { period = '30' } = req.query;
  const days = parseInt(period as string);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Get counts
  const [
    totalUsers,
    totalVenues,
    totalBookings,
    totalMatches,
    newUsers,
    newVenues,
    newBookings,
    newMatches
  ] = await Promise.all([
    prisma.user.count(),
    prisma.venue.count({ where: { isActive: true } }),
    prisma.booking.count(),
    prisma.communityMatch.count(),
    prisma.user.count({ where: { createdAt: { gte: startDate } } }),
    prisma.venue.count({ where: { createdAt: { gte: startDate }, isActive: true } }),
    prisma.booking.count({ where: { createdAt: { gte: startDate } } }),
    prisma.communityMatch.count({ where: { createdAt: { gte: startDate } } })
  ]);

  // Get revenue data
  const revenueData = await prisma.booking.aggregate({
    where: {
      createdAt: { gte: startDate },
      paymentStatus: 'PAID'
    },
    _sum: {
      totalAmount: true
    }
  });

  // Get popular sports
  const popularSports = await prisma.venue.groupBy({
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

  // Get top venues by reviews
  const topVenues = await prisma.venue.findMany({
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

  // Get user growth over time
  const userGrowth = await prisma.user.groupBy({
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
    popularSports: popularSports.map((sport: any) => ({
      sportTypes: sport.sportTypes,
      count: sport._count.sportTypes
    })),
    topVenues: topVenues.map((venue: any) => ({
      id: venue.id,
      name: venue.name,
      city: venue.city,
      reviewCount: venue._count.reviews,
      courtCount: venue._count.courts
    })),
    userGrowth: userGrowth.map((day: any) => ({
      date: day.createdAt,
      newUsers: day._count.id
    }))
  });
}));

// Get user management data
router.get('/users', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (role) where.role = role;
  if (search) {
    where.OR = [
      { name: { contains: search as string, mode: 'insensitive' } },
      { email: { contains: search as string, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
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
    prisma.user.count({ where })
  ]);

  res.json({
    users: users.map((user: any) => ({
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

// Get venue management data
router.get('/venues', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 20, status, city } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (status === 'active') where.isActive = true;
  if (status === 'inactive') where.isActive = false;
  if (city) where.city = { contains: city as string, mode: 'insensitive' };

  const [venues, total] = await Promise.all([
    prisma.venue.findMany({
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
    prisma.venue.count({ where })
  ]);

  res.json({
    venues: venues.map((venue: any) => ({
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

// Get booking analytics
router.get('/bookings', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { page = 1, limit = 20, status, date } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = {};
  if (status) where.status = status;
  if (date) where.bookingDate = new Date(date as string);

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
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
    prisma.booking.count({ where })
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

// Get revenue analytics
router.get('/revenue', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { period = '30' } = req.query;
  const days = parseInt(period as string);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  // Get revenue by date
  const revenueByDate = await prisma.booking.groupBy({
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

  // Get revenue by venue
  const revenueByVenue = await prisma.booking.groupBy({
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

  // Get venue details for revenue breakdown
  const venueRevenue = await Promise.all(
    revenueByVenue.map(async (item: any) => {
      const court = await prisma.court.findUnique({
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
    })
  );

  // Calculate totals
  const totalRevenue = revenueByDate.reduce((sum: number, item: any) => sum + Number(item._sum.totalAmount || 0), 0);
  const totalBookings = revenueByDate.reduce((sum: number, item: any) => sum + item._count.id, 0);

  res.json({
    period: `${days} days`,
    totalRevenue,
    totalBookings,
    averageRevenue: totalBookings > 0 ? totalRevenue / totalBookings : 0,
    revenueByDate: revenueByDate.map((item: any) => ({
      date: item.bookingDate,
      revenue: Number(item._sum.totalAmount || 0),
      bookings: item._count.id
    })),
    revenueByVenue: venueRevenue.sort((a: any, b: any) => b.revenue - a.revenue)
  });
}));

// Update user role
router.put('/users/:id/role', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!['PLAYER', 'OWNER', 'ADMIN'].includes(role)) {
    throw new Error('Invalid role');
  }

  const user = await prisma.user.update({
    where: { id: id as string },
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

// Toggle venue status
router.put('/venues/:id/status', requireAdmin, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isActive } = req.body;

  const venue = await prisma.venue.update({
    where: { id: id as string },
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

export default router; 