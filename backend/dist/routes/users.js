"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const zod_1 = require("zod");
const database_1 = require("../config/database");
const errorHandler_1 = require("../middleware/errorHandler");
const errorHandler_2 = require("../middleware/errorHandler");
const router = (0, express_1.Router)();
const updateProfileSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    phone: zod_1.z.string().optional(),
    avatarUrl: zod_1.z.string().url().optional()
});
router.get('/profile', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const user = await database_1.prisma.user.findUnique({
        where: { id: req.user.id },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            avatarUrl: true,
            isVerified: true,
            createdAt: true,
            updatedAt: true
        }
    });
    if (!user) {
        throw (0, errorHandler_2.createError)('User not found', 404);
    }
    res.json({ user });
}));
router.put('/profile', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const updateData = updateProfileSchema.parse(req.body);
    const filteredUpdateData = {};
    if (updateData.name !== undefined)
        filteredUpdateData.name = updateData.name;
    if (updateData.phone !== undefined)
        filteredUpdateData.phone = updateData.phone;
    if (updateData.avatarUrl !== undefined)
        filteredUpdateData.avatarUrl = updateData.avatarUrl;
    const updatedUser = await database_1.prisma.user.update({
        where: { id: req.user.id },
        data: filteredUpdateData,
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            avatarUrl: true,
            isVerified: true,
            updatedAt: true
        }
    });
    res.json({
        message: 'Profile updated successfully',
        user: updatedUser
    });
}));
router.get('/my-venues', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    if (req.user.role !== 'OWNER' && req.user.role !== 'ADMIN') {
        throw (0, errorHandler_2.createError)('Only venue owners can access this resource', 403);
    }
    const venues = await database_1.prisma.venue.findMany({
        where: { ownerId: req.user.id },
        include: {
            courts: {
                select: {
                    id: true,
                    name: true,
                    sportType: true,
                    isAvailable: true
                }
            },
            _count: {
                select: {
                    courts: true,
                    reviews: true
                }
            }
        },
        orderBy: { createdAt: 'desc' }
    });
    res.json({ venues });
}));
router.get('/notifications', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { userId: req.user.id };
    if (unreadOnly === 'true') {
        where.isRead = false;
    }
    const [notifications, total] = await Promise.all([
        database_1.prisma.notification.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            skip,
            take: Number(limit)
        }),
        database_1.prisma.notification.count({ where })
    ]);
    res.json({
        notifications,
        pagination: {
            page: Number(page),
            limit: Number(limit),
            total,
            pages: Math.ceil(total / Number(limit))
        }
    });
}));
router.put('/notifications/:id/read', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    const { id } = req.params;
    const notification = await database_1.prisma.notification.findUnique({
        where: { id: id }
    });
    if (!notification) {
        throw (0, errorHandler_2.createError)('Notification not found', 404);
    }
    if (notification.userId !== req.user.id) {
        throw (0, errorHandler_2.createError)('Access denied', 403);
    }
    await database_1.prisma.notification.update({
        where: { id: id },
        data: { isRead: true }
    });
    res.json({
        message: 'Notification marked as read'
    });
}));
router.put('/notifications/read-all', (0, errorHandler_1.asyncHandler)(async (req, res) => {
    await database_1.prisma.notification.updateMany({
        where: {
            userId: req.user.id,
            isRead: false
        },
        data: { isRead: true }
    });
    res.json({
        message: 'All notifications marked as read'
    });
}));
exports.default = router;
//# sourceMappingURL=users.js.map