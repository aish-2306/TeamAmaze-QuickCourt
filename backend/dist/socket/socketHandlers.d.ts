import { Server } from 'socket.io';
export declare function setupSocketHandlers(io: Server): void;
export declare function emitBookingUpdate(io: Server, data: any): void;
export declare function emitMatchUpdate(io: Server, data: any): void;
export declare function emitNotification(io: Server, userId: string, notification: any): void;
export declare function emitVenueAvailabilityUpdate(io: Server, data: any): void;
//# sourceMappingURL=socketHandlers.d.ts.map