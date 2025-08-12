import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';

const router = Router();

// Validation schemas
const createMatchSchema = z.object({
  venueId: z.string(),
  title: z.string().min(5).max(255),
  description: z.string().optional(),
  sportType: z.enum(['badminton', 'tennis', 'football', 'cricket', 'basketball', 'squash']),
  matchDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  maxParticipants: z.number().min(2).max(50).optional(),
  entryFee: z.number().min(0).default(0),
  skillLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL']).default('ALL')
});

const updateMatchSchema = createMatchSchema.partial();

const matchFilterSchema = z.object({
  sportType: z.string().optional(),
  city: z.string().optional(),
  skillLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'ALL']).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  status: z.enum(['OPEN', 'FULL', 'CANCELLED', 'COMPLETED']).optional(),
  page: z.number().min(1).default(1),
  limit: z.number().min(1).max(50).default(10)
});

// Get all matches with filtering
router.get('/', asyncHandler(async (req: Request, res: Response) => {
  const filters = matchFilterSchema.parse(req.query);
  const { page, limit, ...searchFilters } = filters;
  const skip = (page - 1) * limit;

  // Build where clause
  const where: any = {};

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

  // Get matches with related data
  const [matches, total] = await Promise.all([
    prisma.communityMatch.findMany({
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
    prisma.communityMatch.count({ where })
  ]);

  // Update current participants count
  const matchesWithCount = matches.map((match: any) => ({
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

// Get match by ID
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const match = await prisma.communityMatch.findUnique({
    where: { id: id as string },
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
    throw createError('Match not found', 404);
  }

  res.json({ match });
}));

// Create new match
router.post('/', asyncHandler(async (req: Request, res: Response) => {
  const matchData = createMatchSchema.parse(req.body);

  // Validate venue exists
  const venue = await prisma.venue.findUnique({
    where: { id: matchData.venueId }
  });

  if (!venue) {
    throw createError('Venue not found', 404);
  }

  // Validate date is in the future
  const matchDate = new Date(matchData.matchDate);
  if (matchDate <= new Date()) {
    throw createError('Match date must be in the future', 400);
  }

  // Validate time format
  const startTime = new Date(`2000-01-01T${matchData.startTime}`);
  const endTime = new Date(`2000-01-01T${matchData.endTime}`);

  if (startTime >= endTime) {
    throw createError('End time must be after start time', 400);
  }

  // Create match
  const match = await prisma.communityMatch.create({
    data: {
      ...matchData,
      organizerId: req.user!.id,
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

// Update match
router.put('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = updateMatchSchema.parse(req.body);

  const match = await prisma.communityMatch.findUnique({
    where: { id: id as string },
    select: {
      id: true,
      organizerId: true,
      status: true,
      currentParticipants: true
    }
  });

  if (!match) {
    throw createError('Match not found', 404);
  }

  // Check if user is organizer or admin
  if (match.organizerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw createError('Only the organizer can update this match', 403);
  }

  // Prevent updates to completed or cancelled matches
  if (match.status === 'COMPLETED' || match.status === 'CANCELLED') {
    throw createError('Cannot update completed or cancelled matches', 400);
  }

  // Validate max participants if updating
  if (updateData.maxParticipants && updateData.maxParticipants < match.currentParticipants) {
    throw createError('Cannot reduce max participants below current participant count', 400);
  }

  // Filter out undefined values
  const filteredUpdateData: any = {};
  Object.entries(updateData).forEach(([key, value]) => {
    if (value !== undefined) {
      filteredUpdateData[key] = value;
    }
  });

  const updatedMatch = await prisma.communityMatch.update({
    where: { id: id as string },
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

// Join match
router.post('/:id/join', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const match = await prisma.communityMatch.findUnique({
    where: { id: id as string },
    include: {
      participants: {
        where: { userId: req.user!.id }
      }
    }
  });

  if (!match) {
    throw createError('Match not found', 404);
  }

  if (match.status !== 'OPEN') {
    throw createError('Match is not open for registration', 400);
  }

  // Check if user is already a participant
  if (match.participants.length > 0) {
    throw createError('You are already registered for this match', 400);
  }

  // Check if match is full
  if (match.maxParticipants && match.currentParticipants >= match.maxParticipants) {
    throw createError('Match is full', 400);
  }

  // Join match
  await prisma.matchParticipant.create({
    data: {
      matchId: id as string,
      userId: req.user!.id,
      status: 'REGISTERED'
    }
  });

  // Update participant count
  await prisma.communityMatch.update({
    where: { id: id as string },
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

// Leave match
router.post('/:id/leave', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const match = await prisma.communityMatch.findUnique({
    where: { id: id as string },
    include: {
      participants: {
        where: { userId: req.user!.id }
      }
    }
  });

  if (!match) {
    throw createError('Match not found', 404);
  }

  if (match.participants.length === 0) {
    throw createError('You are not registered for this match', 400);
  }

  // Leave match
  await prisma.matchParticipant.delete({
    where: {
      matchId_userId: {
        matchId: id as string,
        userId: req.user!.id
      }
    }
  });

  // Update participant count
  await prisma.communityMatch.update({
    where: { id: id as string },
    data: {
      currentParticipants: {
        decrement: 1
      },
      status: 'OPEN' // Reset to open if it was full
    }
  });

  res.json({
    message: 'Successfully left the match'
  });
}));

// Cancel match
router.post('/:id/cancel', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const match = await prisma.communityMatch.findUnique({
    where: { id: id as string },
    select: {
      id: true,
      organizerId: true,
      status: true,
      matchDate: true
    }
  });

  if (!match) {
    throw createError('Match not found', 404);
  }

  // Check if user is organizer or admin
  if (match.organizerId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw createError('Only the organizer can cancel this match', 403);
  }

  // Prevent cancellation of completed matches
  if (match.status === 'COMPLETED') {
    throw createError('Cannot cancel completed matches', 400);
  }

  // Cancel match
  await prisma.communityMatch.update({
    where: { id: id as string },
    data: { status: 'CANCELLED' }
  });

  res.json({
    message: 'Match cancelled successfully'
  });
}));

export default router; 