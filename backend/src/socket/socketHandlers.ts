import { Server, Socket } from 'socket.io';
import { prisma } from '../config/database';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export function setupSocketHandlers(io: Server) {
  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth['token'];
      if (!token) {
        return next(new Error('Authentication token required'));
      }

      // In production, verify JWT token here
      // For now, we'll use a simple approach
      const user = await prisma.user.findFirst({
        where: { id: token },
        select: { id: true, role: true }
      });

      if (!user) {
        return next(new Error('Invalid user'));
      }

      socket.userId = user.id;
      socket.userRole = user.role;
      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`User ${socket.userId} connected`);

    // Join user-specific room
    socket.join(`user-${socket.userId}`);

    // Join venue rooms if user is an owner
    if (socket.userRole === 'OWNER' || socket.userRole === 'ADMIN') {
      socket.on('join-venue', async (venueId: string) => {
        try {
          const venue = await prisma.venue.findFirst({
            where: { 
              id: venueId,
              ...(socket.userRole === 'OWNER' && { ownerId: socket.userId })
            }
          });

          if (venue) {
            socket.join(`venue-${venueId}`);
            socket.emit('venue-joined', { venueId });
          }
        } catch (error) {
          socket.emit('error', { message: 'Failed to join venue room' });
        }
      });
    }

    // Handle booking updates
    socket.on('booking-update', async (data: any) => {
      try {
        const { venueId, courtId, date, startTime, endTime, action } = data;
        
        // Emit to venue room
        io.to(`venue-${venueId}`).emit('booking-updated', {
          type: action,
          courtId,
          date,
          startTime,
          endTime,
          timestamp: new Date().toISOString()
        });

        // Emit to specific user if it's their booking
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
      } catch (error) {
        socket.emit('error', { message: 'Failed to process booking update' });
      }
    });

    // Handle match updates
    socket.on('match-update', async (data: any) => {
      try {
        const { matchId, action } = data;
        
        // Emit to all participants
        const match = await prisma.communityMatch.findUnique({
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
      } catch (error) {
        socket.emit('error', { message: 'Failed to process match update' });
      }
    });

    // Handle venue availability updates
    socket.on('venue-availability', async (data: any) => {
      try {
        const { venueId, courtId, isAvailable, reason } = data;
        
        // Emit to venue room
        io.to(`venue-${venueId}`).emit('availability-updated', {
          courtId,
          isAvailable,
          reason,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        socket.emit('error', { message: 'Failed to process availability update' });
      }
    });

    // Handle real-time chat (for community matches)
    socket.on('join-match-chat', (matchId: string) => {
      socket.join(`match-chat-${matchId}`);
      socket.emit('match-chat-joined', { matchId });
    });

    socket.on('leave-match-chat', (matchId: string) => {
      socket.leave(`match-chat-${matchId}`);
      socket.emit('match-chat-left', { matchId });
    });

    socket.on('match-message', async (data: any) => {
      try {
        const { matchId, message, type = 'text' } = data;
        
        // Validate user is participant
        const participant = await prisma.matchParticipant.findUnique({
          where: {
            matchId_userId: {
              matchId,
              userId: socket.userId!
            }
          }
        });

        if (!participant) {
          socket.emit('error', { message: 'You are not a participant in this match' });
          return;
        }

        // Emit to all match participants
        io.to(`match-chat-${matchId}`).emit('match-message', {
          matchId,
          userId: socket.userId,
          message,
          type,
          timestamp: new Date().toISOString()
        });
      } catch (error) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Handle notifications
    socket.on('mark-notification-read', async (notificationId: string) => {
      try {
        await prisma.notification.update({
          where: {
            id: notificationId,
            userId: socket.userId!
          },
          data: { isRead: true }
        });

        socket.emit('notification-read', { notificationId });
      } catch (error) {
        socket.emit('error', { message: 'Failed to mark notification as read' });
      }
    });

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log(`User ${socket.userId} disconnected`);
    });
  });
}

// Utility functions for emitting events from other parts of the application
export function emitBookingUpdate(io: Server, data: any) {
  const { venueId, courtId, date, startTime, endTime, action, userId } = data;
  
  // Emit to venue room
  io.to(`venue-${venueId}`).emit('booking-updated', {
    type: action,
    courtId,
    date,
    startTime,
    endTime,
    timestamp: new Date().toISOString()
  });

  // Emit to specific user if provided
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

export function emitMatchUpdate(io: Server, data: any) {
  const { matchId, action, participants } = data;
  
  // Emit to all participants
  participants.forEach((participantId: string) => {
    io.to(`user-${participantId}`).emit('match-updated', {
      type: action,
      matchId,
      timestamp: new Date().toISOString()
    });
  });
}

export function emitNotification(io: Server, userId: string, notification: any) {
  io.to(`user-${userId}`).emit('new-notification', {
    ...notification,
    timestamp: new Date().toISOString()
  });
}

export function emitVenueAvailabilityUpdate(io: Server, data: any) {
  const { venueId, courtId, isAvailable, reason } = data;
  
  io.to(`venue-${venueId}`).emit('availability-updated', {
    courtId,
    isAvailable,
    reason,
    timestamp: new Date().toISOString()
  });
} 