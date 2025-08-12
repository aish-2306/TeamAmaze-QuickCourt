import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { createError } from '../middleware/errorHandler';
import { requirePlayerOrOwner } from '../middleware/auth';

const router = Router();

// Validation schemas
const createBookingSchema = z.object({
  courtId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  specialRequests: z.string().optional()
});

const updateBookingSchema = z.object({
  status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
  specialRequests: z.string().optional()
});

const timeSlotQuerySchema = z.object({
  courtId: z.string(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  sportType: z.string().optional()
});

// Get available time slots for a court
router.get('/available-slots', asyncHandler(async (req: Request, res: Response) => {
  const { courtId, date } = timeSlotQuerySchema.parse(req.query);

  const court = await prisma.court.findUnique({
    where: { id: courtId },
    include: {
      venue: {
        select: {
          id: true,
          name: true,
          openingHours: true,
          pricingRules: true
        }
      }
    }
  });

  if (!court) {
    throw createError('Court not found', 404);
  }

  if (!court.isAvailable) {
    throw createError('Court is not available for booking', 400);
  }

  // Get all time slots for the date
  const timeSlots = await prisma.timeSlot.findMany({
    where: {
      courtId,
      date: new Date(date),
      isAvailable: true
    },
    orderBy: { startTime: 'asc' }
  });

  // Get existing bookings for the date
  const existingBookings = await prisma.booking.findMany({
    where: {
      courtId,
      bookingDate: new Date(date),
      status: { in: ['CONFIRMED', 'PENDING'] }
    },
    select: {
      startTime: true,
      endTime: true
    }
  });

  // Filter out booked slots
  const availableSlots = timeSlots.filter((slot: any) => {
    const slotStart = new Date(`2000-01-01T${slot.startTime}`);
    const slotEnd = new Date(`2000-01-01T${slot.endTime}`);

    return !existingBookings.some((booking: any) => {
      const bookingStart = new Date(`2000-01-01T${booking.startTime}`);
      const bookingEnd = new Date(`2000-01-01T${booking.endTime}`);

      // Check for overlap
      return (slotStart < bookingEnd && slotEnd > bookingStart);
    });
  });

  res.json({
    court: {
      id: court.id,
      name: court.name,
      sportType: court.sportType,
      venue: court.venue
    },
    date,
    availableSlots: availableSlots.map((slot: any) => ({
      id: slot.id,
      startTime: slot.startTime,
      endTime: slot.endTime,
      durationMinutes: slot.durationMinutes,
      price: slot.price
    }))
  });
}));

// Create a new booking
router.post('/', requirePlayerOrOwner, asyncHandler(async (req: Request, res: Response) => {
  const { courtId, date, startTime, endTime, specialRequests } = createBookingSchema.parse(req.body);
  
  // Schema validation ensures these are strings
  if (!startTime || !endTime) {
    throw createError('Start time and end time are required', 400);
  }
  const startTimeStr: string = startTime;
  const endTimeStr: string = endTime;

  // Validate court exists and is available
  const court = await prisma.court.findUnique({
    where: { id: courtId },
    include: {
      venue: {
        select: {
          id: true,
          name: true,
          pricingRules: true
        }
      }
    }
  });

  if (!court) {
    throw createError('Court not found', 404);
  }

  if (!court.isAvailable) {
    throw createError('Court is not available for booking', 400);
  }

  // Check if time slot is available
  const timeSlot = await prisma.timeSlot.findFirst({
    where: {
      courtId,
      date: new Date(date),
      startTime: new Date(`2000-01-01T${startTimeStr}`),
      endTime: new Date(`2000-01-01T${endTimeStr}`),
      isAvailable: true
    }
  });

  if (!timeSlot) {
    throw createError('Selected time slot is not available', 400);
  }

  // Check for booking conflicts
  const conflictingBooking = await prisma.booking.findFirst({
    where: {
      courtId,
      bookingDate: new Date(date),
      status: { in: ['CONFIRMED', 'PENDING'] },
      OR: [
        {
          startTime: { lt: new Date(`2000-01-01T${endTimeStr}`) },
          endTime: { gt: new Date(`2000-01-01T${startTimeStr}`) }
        }
      ]
    }
  });

  if (conflictingBooking) {
    throw createError('Selected time slot conflicts with an existing booking', 400);
  }

  // Calculate total amount
  const startHour = parseInt(startTimeStr.split(':')[0]);
  const isPeakHour = startHour >= 18 || startHour <= 8; // 6 PM to 8 AM
  const pricingRules = court.venue.pricingRules as any || {};
  const hourlyRate = isPeakHour
    ? pricingRules.peakHourRate || 150
    : pricingRules.offPeakRate || 100;

  const durationHours = (new Date(`2000-01-01T${endTimeStr}`).getTime() -
                        new Date(`2000-01-01T${startTimeStr}`).getTime()) / (1000 * 60 * 60);
  const totalAmount = hourlyRate * durationHours;

  // Create booking
  const booking = await prisma.booking.create({
    data: {
      userId: req.user!.id,
      courtId,
      timeSlotId: timeSlot.id,
      bookingDate: new Date(date),
      startTime: new Date(`2000-01-01T${startTimeStr}`),
      endTime: new Date(`2000-01-01T${endTimeStr}`),
      totalAmount,
      specialRequests: specialRequests || null,
      status: 'PENDING',
      paymentStatus: 'PENDING'
    },
    include: {
      court: {
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              address: true
            }
          }
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  res.status(201).json({
    message: 'Booking created successfully',
    booking: {
      id: booking.id,
      court: booking.court,
      date: booking.bookingDate,
      startTime: booking.startTime,
      endTime: booking.endTime,
      totalAmount: booking.totalAmount,
      status: booking.status,
      specialRequests: booking.specialRequests,
      user: booking.user
    }
  });
}));

// Get user's bookings
router.get('/my-bookings', requirePlayerOrOwner, asyncHandler(async (req: Request, res: Response) => {
  const { status, page = 1, limit = 10 } = req.query;
  const skip = (Number(page) - 1) * Number(limit);

  const where: any = { userId: req.user!.id };
  if (status && status !== 'all') {
    where.status = status;
  }

  const [bookings, total] = await Promise.all([
    prisma.booking.findMany({
      where,
      include: {
        court: {
          include: {
            venue: {
              select: {
                id: true,
                name: true,
                address: true,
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

// Get booking by ID
router.get('/:id', requirePlayerOrOwner, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      court: {
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              address: true,
              city: true
            }
          }
        }
      },
      user: {
        select: {
          id: true,
          name: true,
          email: true
        }
      }
    }
  });

  if (!booking) {
    throw createError('Booking not found', 404);
  }

  // Check if user owns the booking or is admin/owner
  if (booking.userId !== req.user!.id && req.user!.role !== 'ADMIN' && req.user!.role !== 'OWNER') {
    throw createError('Access denied', 403);
  }

  res.json({ booking });
}));

// Update booking
router.put('/:id', requirePlayerOrOwner, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData = updateBookingSchema.parse(req.body);

  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      status: true,
      paymentStatus: true
    }
  });

  if (!booking) {
    throw createError('Booking not found', 404);
  }

  // Check if user owns the booking or is admin/owner
  if (booking.userId !== req.user!.id && req.user!.role !== 'ADMIN' && req.user!.role !== 'OWNER') {
    throw createError('Access denied', 403);
  }

  // Prevent updates to completed or cancelled bookings
  if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED') {
    throw createError('Cannot update completed or cancelled bookings', 400);
  }

  // Filter out undefined values
  const filteredUpdateData: any = {};
  if (updateData.status !== undefined) filteredUpdateData.status = updateData.status;
  if (updateData.specialRequests !== undefined) filteredUpdateData.specialRequests = updateData.specialRequests;

  const updatedBooking = await prisma.booking.update({
    where: { id },
    data: filteredUpdateData,
    include: {
      court: {
        include: {
          venue: {
            select: {
              id: true,
              name: true,
              address: true
            }
          }
        }
      }
    }
  });

  res.json({
    message: 'Booking updated successfully',
    booking: updatedBooking
  });
}));

// Cancel booking
router.post('/:id/cancel', requirePlayerOrOwner, asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const booking = await prisma.booking.findUnique({
    where: { id },
    select: {
      id: true,
      userId: true,
      status: true,
      paymentStatus: true,
      bookingDate: true,
      startTime: true
    }
  });

  if (!booking) {
    throw createError('Booking not found', 404);
  }

  // Check if user owns the booking or is admin/owner
  if (booking.userId !== req.user!.id && req.user!.role !== 'ADMIN' && req.user!.role !== 'OWNER') {
    throw createError('Access denied', 403);
  }

  // Check if booking can be cancelled (not completed, not in the past)
  if (booking.status === 'COMPLETED') {
    throw createError('Cannot cancel completed bookings', 400);
  }

  const now = new Date();
  const bookingDateTime = new Date(`${booking.bookingDate.toISOString().split('T')[0]}T${booking.startTime.toTimeString().split(' ')[0]}`);

  if (bookingDateTime <= now) {
    throw createError('Cannot cancel past or ongoing bookings', 400);
  }

  // Cancel booking
  const cancelledBooking = await prisma.booking.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      paymentStatus: 'REFUNDED' // In production, integrate with payment provider
    }
  });

  res.json({
    message: 'Booking cancelled successfully',
    booking: cancelledBooking
  });
}));

export default router; 