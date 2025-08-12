"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
const createBookingSchema = zod_1.z.object({
    courtId: zod_1.z.string(),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
    endTime: zod_1.z.string().regex(/^\d{2}:\d{2}$/),
    specialRequests: zod_1.z.string().optional()
});
const updateBookingSchema = zod_1.z.object({
    status: zod_1.z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED']).optional(),
    specialRequests: zod_1.z.string().optional()
});
const timeSlotQuerySchema = zod_1.z.object({
    courtId: zod_1.z.string(),
    date: zod_1.z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    sportType: zod_1.z.string().optional()
});
router.get('/available-slots', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { courtId, date } = timeSlotQuerySchema.parse(req.query);
    const court = await database_1.prisma.court.findUnique({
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
        throw (0, errorHandler_2.createError)('Court not found', 404);
    }
    if (!court.isAvailable) {
        throw (0, errorHandler_2.createError)('Court is not available for booking', 400);
    }
    const timeSlots = await database_1.prisma.timeSlot.findMany({
        where: {
            courtId,
            date: new Date(date),
            isAvailable: true
        },
        orderBy: { startTime: 'asc' }
    });
    const existingBookings = await database_1.prisma.booking.findMany({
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
    const availableSlots = timeSlots.filter((slot) => {
        const slotStart = new Date(`2000-01-01T${slot.startTime}`);
        const slotEnd = new Date(`2000-01-01T${slot.endTime}`);
        return !existingBookings.some((booking) => {
            const bookingStart = new Date(`2000-01-01T${booking.startTime}`);
            const bookingEnd = new Date(`2000-01-01T${booking.endTime}`);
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
        availableSlots: availableSlots.map((slot) => ({
            id: slot.id,
            startTime: slot.startTime,
            endTime: slot.endTime,
            durationMinutes: slot.durationMinutes,
            price: slot.price
        }))
    });
}));
router.post('/', auth_1.requirePlayerOrOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { courtId, date, startTime, endTime, specialRequests } = createBookingSchema.parse(req.body);
    if (!startTime || !endTime) {
        throw (0, errorHandler_2.createError)('Start time and end time are required', 400);
    }
    const startTimeStr = startTime;
    const endTimeStr = endTime;
    const court = await database_1.prisma.court.findUnique({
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
        throw (0, errorHandler_2.createError)('Court not found', 404);
    }
    if (!court.isAvailable) {
        throw (0, errorHandler_2.createError)('Court is not available for booking', 400);
    }
    const timeSlot = await database_1.prisma.timeSlot.findFirst({
        where: {
            courtId,
            date: new Date(date),
            startTime: new Date(`2000-01-01T${startTimeStr}`),
            endTime: new Date(`2000-01-01T${endTimeStr}`),
            isAvailable: true
        }
    });
    if (!timeSlot) {
        throw (0, errorHandler_2.createError)('Selected time slot is not available', 400);
    }
    const conflictingBooking = await database_1.prisma.booking.findFirst({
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
        throw (0, errorHandler_2.createError)('Selected time slot conflicts with an existing booking', 400);
    }
    const startHour = parseInt(startTimeStr.split(':')[0]);
    const isPeakHour = startHour >= 18 || startHour <= 8;
    const pricingRules = court.venue.pricingRules || {};
    const hourlyRate = isPeakHour
        ? pricingRules.peakHourRate || 150
        : pricingRules.offPeakRate || 100;
    const durationHours = (new Date(`2000-01-01T${endTimeStr}`).getTime() -
        new Date(`2000-01-01T${startTimeStr}`).getTime()) / (1000 * 60 * 60);
    const totalAmount = hourlyRate * durationHours;
    const booking = await database_1.prisma.booking.create({
        data: {
            userId: req.user.id,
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
router.get('/my-bookings', auth_1.requirePlayerOrOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { status, page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { userId: req.user.id };
    if (status && status !== 'all') {
        where.status = status;
    }
    const [bookings, total] = await Promise.all([
        database_1.prisma.booking.findMany({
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
router.get('/:id', auth_1.requirePlayerOrOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const booking = await database_1.prisma.booking.findUnique({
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
        throw (0, errorHandler_2.createError)('Booking not found', 404);
    }
    if (booking.userId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
        throw (0, errorHandler_2.createError)('Access denied', 403);
    }
    res.json({ booking });
}));
router.put('/:id', auth_1.requirePlayerOrOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const updateData = updateBookingSchema.parse(req.body);
    const booking = await database_1.prisma.booking.findUnique({
        where: { id },
        select: {
            id: true,
            userId: true,
            status: true,
            paymentStatus: true
        }
    });
    if (!booking) {
        throw (0, errorHandler_2.createError)('Booking not found', 404);
    }
    if (booking.userId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
        throw (0, errorHandler_2.createError)('Access denied', 403);
    }
    if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED') {
        throw (0, errorHandler_2.createError)('Cannot update completed or cancelled bookings', 400);
    }
    const filteredUpdateData = {};
    if (updateData.status !== undefined)
        filteredUpdateData.status = updateData.status;
    if (updateData.specialRequests !== undefined)
        filteredUpdateData.specialRequests = updateData.specialRequests;
    const updatedBooking = await database_1.prisma.booking.update({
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
router.post('/:id/cancel', auth_1.requirePlayerOrOwner, (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const booking = await database_1.prisma.booking.findUnique({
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
        throw (0, errorHandler_2.createError)('Booking not found', 404);
    }
    if (booking.userId !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'OWNER') {
        throw (0, errorHandler_2.createError)('Access denied', 403);
    }
    if (booking.status === 'COMPLETED') {
        throw (0, errorHandler_2.createError)('Cannot cancel completed bookings', 400);
    }
    const now = new Date();
    const bookingDateTime = new Date(`${booking.bookingDate.toISOString().split('T')[0]}T${booking.startTime.toTimeString().split(' ')[0]}`);
    if (bookingDateTime <= now) {
        throw (0, errorHandler_2.createError)('Cannot cancel past or ongoing bookings', 400);
    }
    const cancelledBooking = await database_1.prisma.booking.update({
        where: { id },
        data: {
            status: 'CANCELLED',
            paymentStatus: 'REFUNDED'
        }
    });
    res.json({
        message: 'Booking cancelled successfully',
        booking: cancelledBooking
    });
}));
exports.default = router;
//# sourceMappingURL=bookings.js.map