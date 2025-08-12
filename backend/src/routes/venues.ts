import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';
import { requireOwner } from '../middleware/auth';
import { getCache, setCache, clearCachePattern } from '../config/redis';

const router = Router();

// Validation schemas
const createVenueSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  zipCode: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  sportTypes: z.array(z.enum(['badminton', 'tennis', 'football', 'cricket', 'basketball', 'squash'])),
  amenities: z.array(z.string()).optional(),
  openingHours: z.record(z.object({
    open: z.string(),
    close: z.string()
  })).optional(),
  pricingRules: z.object({
    peakHourRate: z.number().positive(),
    offPeakRate: z.number().positive(),
    currency: z.string().default('INR')
  }).optional(),
  images: z.array(z.string().url()).optional()
});

const updateVenueSchema = createVenueSchema.partial();

const venueFilterSchema = z.object({
  sportType: z.string().optional(),
  city: z.string().optional(),
  amenities: z.array(z.string()).optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  rating: z.number().min(1).max(5).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(10),
  sortBy: z.enum(['name', 'rating', 'price', 'distance']).default('name'),
  sortOrder: z.enum(['asc', 'desc']).default('asc')
});

// Get all venues with optional filtering
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const filters = venueFilterSchema.parse(req.query);

  // Try cache first
  const cacheKey = `venues:${JSON.stringify(filters)}`;
  const cached = await getCache(cacheKey);
  if (cached) {
    return res.json(cached);
  }

  const { page, limit, sortBy, sortOrder, ...searchFilters } = filters;
  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = { isActive: true };

  if (searchFilters.sportType) {
    where.sportTypes = { has: searchFilters.sportType };
  }

  if (searchFilters.city) {
    where.city = { contains: searchFilters.city, mode: 'insensitive' };
  }

  if (searchFilters.amenities && searchFilters.amenities.length > 0) {
    where.amenities = { hasEvery: searchFilters.amenities };
  }

  // Build order by
  const orderBy: any = {};
  if (sortBy === 'rating') {
    orderBy.reviews = { _count: sortOrder };
  } else if (sortBy === 'price') {
    orderBy.pricingRules = sortOrder;
  } else {
    orderBy[sortBy] = sortOrder;
  }

  // Get venues with related data
  const [venues, total] = await Promise.all([
    prisma.venue.findMany({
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
    prisma.venue.count({ where })
  ]);

  // Calculate average ratings
  const venuesWithRating = venues.map((venue: any) => {
    const avgRating = venue.reviews.length > 0
      ? venue.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / venue.reviews.length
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

  // Cache the result for 15 minutes
  await setCache(cacheKey, result, 900);

  return res.json(result);
}));

// Get venue by ID
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const venue = await prisma.venue.findUnique({
    where: { id: id as string, isActive: true },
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
    throw createError('Venue not found', 404);
  }

  // Calculate average rating
  const avgRating = venue.reviews.length > 0
    ? venue.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / venue.reviews.length
    : 0;

  const result = {
    ...venue,
    averageRating: Math.round(avgRating * 10) / 10
  };

  res.json(result);
}));

// Create new venue (owner only)
router.post('/', requireOwner, asyncHandler(async (req: Request, res: Response) => {
  const venueData = createVenueSchema.parse(req.body);

  // Filter out undefined values
  const filteredVenueData: any = {};
  Object.entries(venueData).forEach(([key, value]) => {
    if (value !== undefined) {
      filteredVenueData[key] = value;
    }
  });

  const venue = await prisma.venue.create({
    data: {
      ...filteredVenueData,
      ownerId: req.user!.id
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

  // Clear venue cache
  await clearCachePattern('venues:*');

  res.status(201).json({
    message: 'Venue created successfully',
    venue
  });
}));

// Update venue (owner only)
router.put('/:id', requireOwner, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = updateVenueSchema.parse(req.body);

  const venue = await prisma.venue.findUnique({
    where: { id: id as string },
    select: { ownerId: true }
  });

  if (!venue) {
    throw createError('Venue not found', 404);
  }

  // Filter out undefined values
  const filteredUpdateData: any = {};
  Object.entries(updateData).forEach(([key, value]) => {
    if (value !== undefined) {
      filteredUpdateData[key] = value;
    }
  });

  const updatedVenue = await prisma.venue.update({
    where: { id: id as string },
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

  // Clear venue cache
  await clearCachePattern('venues:*');

  res.json({
    message: 'Venue updated successfully',
    venue: updatedVenue
  });
}));

// Delete venue (owner only)
router.delete('/:id', requireOwner, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const venue = await prisma.venue.findUnique({
    where: { id: id as string },
    select: { ownerId: true }
  });

  if (!venue) {
    throw createError('Venue not found', 404);
  }

  // Soft delete - mark as inactive
  await prisma.venue.update({
    where: { id: id as string },
    data: { isActive: false }
  });

  // Clear venue cache
  await clearCachePattern('venues:*');

  res.json({
    message: 'Venue deleted successfully'
  });
}));

// Search venues by location
router.get('/search/nearby', asyncHandler(async (req: Request, res: Response) => {
  const { latitude, longitude, radius = 10, sportType } = req.query;

  if (!latitude || !longitude) {
    throw createError('Latitude and longitude are required', 400);
  }

  const lat = parseFloat(latitude as string);
  const lng = parseFloat(longitude as string);
  const radiusKm = parseFloat(radius as string);

  // Simple distance calculation (Haversine formula would be better for production)
  const venues = await prisma.venue.findMany({
    where: {
      isActive: true,
      latitude: {
        gte: lat - (radiusKm / 111), // Rough conversion
        lte: lat + (radiusKm / 111)
      },
      longitude: {
        gte: lng - (radiusKm / 111),
        lte: lng + (radiusKm / 111)
      },
      ...(sportType && { sportTypes: { has: sportType as string } })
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

  // Calculate distances and ratings
  const venuesWithDistance = venues.map((venue: any) => {
    const distance = Math.sqrt(
      Math.pow(Number(venue.latitude || 0) - lat, 2) +
      Math.pow(Number(venue.longitude || 0) - lng, 2)
    ) * 111; // Rough conversion to km

    const avgRating = venue.reviews.length > 0
      ? venue.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / venue.reviews.length
      : 0;

    return {
      ...venue,
      distance: Math.round(distance * 100) / 100,
      averageRating: Math.round(avgRating * 10) / 10
    };
  });

  // Sort by distance
  venuesWithDistance.sort((a: any, b: any) => a.distance - b.distance);

  res.json({
    venues: venuesWithDistance,
    searchLocation: { latitude: lat, longitude: lng },
    radius: radiusKm
  });
}));

export default router; 