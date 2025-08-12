"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupSocketHandlers = setupSocketHandlers;
exports.emitBookingUpdate = emitBookingUpdate;
exports.emitMatchUpdate = emitMatchUpdate;
exports.emitNotification = emitNotification;
exports.emitVenueAvailabilityUpdate = emitVenueAvailabilityUpdate;
const database_1 = require("../config/database");
function setupSocketHandlers(io) {
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth['token'];
            if (!token) {
                return next(new Error('Authentication token required'));
            }
            const user = await database_1.prisma.user.findFirst({
                where: { id: token },
                select: { id: true, role: true }
            });
            if (!user) {
                return next(new Error('Invalid user'));
            }
            socket.userId = user.id;
            socket.userRole = user.role;
            next();
        }
        catch (error) {
            next(new Error('Authentication failed'));
        }
    });
    io.on('connection', (socket) => {
        console.log(`User ${socket.userId} connected`);
        socket.join(`user-${socket.userId}`);
        if (socket.userRole === 'OWNER' || socket.userRole === 'ADMIN') {
            socket.on('join-venue', async (venueId) => {
                try {
                    const venue = await database_1.prisma.venue.findFirst({
                        where: {
                            id: venueId,
                            ...(socket.userRole === 'OWNER' && { ownerId: socket.userId })
                        }
                    });
                    if (venue) {
                        socket.join(`venue-${venueId}`);
                        socket.emit('venue-joined', { venueId });
                    }
                }
                catch (error) {
                    socket.emit('error', { message: 'Failed to join venue room' });
                }
            });
        }
        socket.on('booking-update', async (data) => {
            try {
                const { venueId, courtId, date, startTime, endTime, action } = data;
                io.to(`venue-${venueId}`).emit('booking-updated', {
                    type: action,
                    courtId,
                    date,
                    startTime,
                    endTime,
                    timestamp: new Date().toISOString()
                });
                if (data.userId) {
                    io.to(`user-${data.userId}`).emit('booking-updated', {
                        type: action,
                        courtId,
                        date,
                        startTime,
                        endTime,
                        timestamp: new Date().toISOString()
                    });
                }
            }
            catch (error) {
                socket.emit('error', { message: 'Failed to process booking update' });
            }
        });
        socket.on('match-update', async (data) => {
            try {
                const { matchId, action } = data;
                const match = await database_1.prisma.communityMatch.findUnique({
                    where: { id: matchId },
                    include: {
                        participants: {
                            select: { userId: true }
                        }
                    }
                });
                if (match) {
                    match.participants.forEach(participant => {
                        io.to(`user-${participant.userId}`).emit('match-updated', {
                            type: action,
                            matchId,
                            timestamp: new Date().toISOString()
                        });
                    });
                }
            }
            catch (error) {
                socket.emit('error', { message: 'Failed to process match update' });
            }
        });
        socket.on('venue-availability', async (data) => {
            try {
                const { venueId, courtId, isAvailable, reason } = data;
                io.to(`venue-${venueId}`).emit('availability-updated', {
                    courtId,
                    isAvailable,
                    reason,
                    timestamp: new Date().toISOString()
                });
            }
            catch (error) {
                socket.emit('error', { message: 'Failed to process availability update' });
            }
        });
        socket.on('join-match-chat', (matchId) => {
            socket.join(`match-chat-${matchId}`);
            socket.emit('match-chat-joined', { matchId });
        });
        socket.on('leave-match-chat', (matchId) => {
            socket.leave(`match-chat-${matchId}`);
            socket.emit('match-chat-left', { matchId });
        });
        socket.on('match-message', async (data) => {
            try {
                const { matchId, message, type = 'text' } = data;
                const participant = await database_1.prisma.matchParticipant.findUnique({
                    where: {
                        matchId_userId: {
                            matchId,
                            userId: socket.userId
                        }
                    }
                });
                if (!participant) {
                    socket.emit('error', { message: 'You are not a participant in this match' });
                    return;
                }
                io.to(`match-chat-${matchId}`).emit('match-message', {
                    matchId,
                    userId: socket.userId,
                    message,
                    type,
                    timestamp: new Date().toISOString()
                });
            }
            catch (error) {
                socket.emit('error', { message: 'Failed to send message' });
            }
        });
        socket.on('mark-notification-read', async (notificationId) => {
            try {
                await database_1.prisma.notification.update({
                    where: {
                        id: notificationId,
                        userId: socket.userId
                    },
                    data: { isRead: true }
                });
                socket.emit('notification-read', { notificationId });
            }
            catch (error) {
                socket.emit('error', { message: 'Failed to mark notification as read' });
            }
        });
        socket.on('disconnect', () => {
            console.log(`User ${socket.userId} disconnected`);
        });
    });
}
function emitBookingUpdate(io, data) {
    const { venueId, courtId, date, startTime, endTime, action, userId } = data;
    io.to(`venue-${venueId}`).emit('booking-updated', {
        type: action,
        courtId,
        date,
        startTime,
        endTime,
        timestamp: new Date().toISOString()
    });
    if (userId) {
        io.to(`user-${userId}`).emit('booking-updated', {
            type: action,
            courtId,
            date,
            startTime,
            endTime,
            timestamp: new Date().toISOString()
        });
    }
}
function emitMatchUpdate(io, data) {
    const { matchId, action, participants } = data;
    participants.forEach((participantId) => {
        io.to(`user-${participantId}`).emit('match-updated', {
            type: action,
            matchId,
            timestamp: new Date().toISOString()
        });
    });
}
function emitNotification(io, userId, notification) {
    io.to(`user-${userId}`).emit('new-notification', {
        ...notification,
        timestamp: new Date().toISOString()
    });
}
function emitVenueAvailabilityUpdate(io, data) {
    const { venueId, courtId, isAvailable, reason } = data;
    io.to(`venue-${venueId}`).emit('availability-updated', {
        courtId,
        isAvailable,
        reason,
        timestamp: new Date().toISOString()
    });
}
//# sourceMappingURL=socketHandlers.js.map