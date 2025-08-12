"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('🌱 Starting database seeding...');
    await prisma.booking.deleteMany();
    await prisma.timeSlot.deleteMany();
    await prisma.court.deleteMany();
    await prisma.review.deleteMany();
    await prisma.communityMatch.deleteMany();
    await prisma.matchParticipant.deleteMany();
    await prisma.venue.deleteMany();
    await prisma.user.deleteMany();
    console.log('🧹 Cleared existing data');
    const adminPassword = await bcryptjs_1.default.hash('admin123', 12);
    await prisma.user.create({
        data: {
            name: 'Admin User',
            email: 'admin@quickcourt.com',
            passwordHash: adminPassword,
            role: 'ADMIN',
            isVerified: true
        }
    });
    const ownerPassword = await bcryptjs_1.default.hash('owner123', 12);
    const owner = await prisma.user.create({
        data: {
            name: 'Venue Owner',
            email: 'owner@quickcourt.com',
            passwordHash: ownerPassword,
            role: 'OWNER',
            isVerified: true,
            phone: '+91-9876543210'
        }
    });
    const player1Password = await bcryptjs_1.default.hash('player123', 12);
    const player1 = await prisma.user.create({
        data: {
            name: 'John Player',
            email: 'john@example.com',
            passwordHash: player1Password,
            role: 'PLAYER',
            isVerified: true,
            phone: '+91-9876543211'
        }
    });
    const player2Password = await bcryptjs_1.default.hash('player123', 12);
    const player2 = await prisma.user.create({
        data: {
            name: 'Jane Player',
            email: 'jane@example.com',
            passwordHash: player2Password,
            role: 'PLAYER',
            isVerified: true,
            phone: '+91-9876543212'
        }
    });
    console.log('👥 Created users');
    const venue = await prisma.venue.create({
        data: {
            ownerId: owner.id,
            name: 'Elite Sports Complex',
            description: 'Premium sports facility with multiple courts and amenities',
            address: '123 Sports Avenue',
            city: 'Mumbai',
            state: 'Maharashtra',
            zipCode: '400001',
            latitude: 19.0760,
            longitude: 72.8777,
            sportTypes: ['badminton', 'tennis', 'football'],
            amenities: ['parking', 'changing_rooms', 'cafeteria', 'shower_facilities'],
            openingHours: {
                monday: { open: '06:00', close: '22:00' },
                tuesday: { open: '06:00', close: '22:00' },
                wednesday: { open: '06:00', close: '22:00' },
                thursday: { open: '06:00', close: '22:00' },
                friday: { open: '06:00', close: '22:00' },
                saturday: { open: '06:00', close: '22:00' },
                sunday: { open: '06:00', close: '22:00' }
            },
            pricingRules: {
                peakHourRate: 200,
                offPeakRate: 150,
                currency: 'INR'
            },
            images: [
                'https://example.com/venue1.jpg',
                'https://example.com/venue2.jpg'
            ],
            isActive: true
        }
    });
    console.log('🏟️ Created venue');
    const badmintonCourt = await prisma.court.create({
        data: {
            venueId: venue.id,
            name: 'Badminton Court 1',
            sportType: 'badminton',
            surfaceType: 'synthetic',
            courtNumber: 1,
            isAvailable: true
        }
    });
    const tennisCourt = await prisma.court.create({
        data: {
            venueId: venue.id,
            name: 'Tennis Court 1',
            sportType: 'tennis',
            surfaceType: 'hard',
            courtNumber: 2,
            isAvailable: true
        }
    });
    await prisma.court.create({
        data: {
            venueId: venue.id,
            name: 'Football Ground',
            sportType: 'football',
            surfaceType: 'turf',
            courtNumber: 3,
            isAvailable: true
        }
    });
    console.log('🏸 Created courts');
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const timeSlots = [];
    for (let hour = 6; hour <= 21; hour++) {
        const startTime = new Date(`2000-01-01T${hour.toString().padStart(2, '0')}:00:00`);
        const endTime = new Date(`2000-01-01T${(hour + 1).toString().padStart(2, '0')}:00:00`);
        timeSlots.push(prisma.timeSlot.create({
            data: {
                courtId: badmintonCourt.id,
                date: today,
                startTime,
                endTime,
                durationMinutes: 60,
                price: hour >= 18 || hour <= 8 ? 200 : 150,
                isAvailable: true
            }
        }));
        timeSlots.push(prisma.timeSlot.create({
            data: {
                courtId: badmintonCourt.id,
                date: tomorrow,
                startTime,
                endTime,
                durationMinutes: 60,
                price: hour >= 18 || hour <= 8 ? 200 : 150,
                isAvailable: true
            }
        }));
        timeSlots.push(prisma.timeSlot.create({
            data: {
                courtId: tennisCourt.id,
                date: today,
                startTime,
                endTime,
                durationMinutes: 60,
                price: hour >= 18 || hour <= 8 ? 250 : 200,
                isAvailable: true
            }
        }));
    }
    await Promise.all(timeSlots);
    console.log('⏰ Created time slots');
    await prisma.booking.create({
        data: {
            userId: player1.id,
            courtId: badmintonCourt.id,
            timeSlotId: (await prisma.timeSlot.findFirst({
                where: { courtId: badmintonCourt.id, date: today }
            })).id,
            bookingDate: today,
            startTime: new Date('2000-01-01T18:00:00'),
            endTime: new Date('2000-01-01T19:00:00'),
            totalAmount: 200,
            status: 'CONFIRMED',
            paymentStatus: 'PAID'
        }
    });
    await prisma.booking.create({
        data: {
            userId: player2.id,
            courtId: tennisCourt.id,
            timeSlotId: (await prisma.timeSlot.findFirst({
                where: { courtId: tennisCourt.id, date: today }
            })).id,
            bookingDate: today,
            startTime: new Date('2000-01-01T19:00:00'),
            endTime: new Date('2000-01-01T20:00:00'),
            totalAmount: 250,
            status: 'CONFIRMED',
            paymentStatus: 'PAID'
        }
    });
    console.log('📅 Created sample bookings');
    const match = await prisma.communityMatch.create({
        data: {
            organizerId: player1.id,
            venueId: venue.id,
            title: 'Weekend Badminton Tournament',
            description: 'Join us for a fun badminton tournament this weekend!',
            sportType: 'badminton',
            matchDate: tomorrow,
            startTime: new Date('2000-01-01T16:00:00'),
            endTime: new Date('2000-01-01T18:00:00'),
            maxParticipants: 8,
            currentParticipants: 2,
            entryFee: 100,
            skillLevel: 'INTERMEDIATE',
            status: 'OPEN'
        }
    });
    await prisma.matchParticipant.create({
        data: {
            matchId: match.id,
            userId: player1.id,
            status: 'CONFIRMED'
        }
    });
    await prisma.matchParticipant.create({
        data: {
            matchId: match.id,
            userId: player2.id,
            status: 'CONFIRMED'
        }
    });
    console.log('🏆 Created community match');
    await prisma.review.create({
        data: {
            userId: player1.id,
            venueId: venue.id,
            rating: 5,
            comment: 'Excellent facility with well-maintained courts. Staff is very friendly and helpful.'
        }
    });
    await prisma.review.create({
        data: {
            userId: player2.id,
            venueId: venue.id,
            rating: 4,
            comment: 'Great venue for sports. Good amenities and clean facilities.'
        }
    });
    console.log('⭐ Created sample reviews');
    await prisma.notification.create({
        data: {
            userId: player1.id,
            title: 'Booking Confirmed',
            message: 'Your badminton court booking for today at 6 PM has been confirmed.',
            type: 'BOOKING'
        }
    });
    await prisma.notification.create({
        data: {
            userId: player2.id,
            title: 'New Match Available',
            message: 'A new badminton tournament has been organized for this weekend.',
            type: 'MATCH'
        }
    });
    console.log('🔔 Created sample notifications');
    console.log('✅ Database seeding completed successfully!');
    console.log('\n📋 Sample Data Summary:');
    console.log(`- Users: ${await prisma.user.count()}`);
    console.log(`- Venues: ${await prisma.venue.count()}`);
    console.log(`- Courts: ${await prisma.court.count()}`);
    console.log(`- Time Slots: ${await prisma.timeSlot.count()}`);
    console.log(`- Bookings: ${await prisma.booking.count()}`);
    console.log(`- Community Matches: ${await prisma.communityMatch.count()}`);
    console.log(`- Reviews: ${await prisma.review.count()}`);
    console.log(`- Notifications: ${await prisma.notification.count()}`);
    console.log('\n🔑 Sample Login Credentials:');
    console.log('Admin: admin@quickcourt.com / admin123');
    console.log('Owner: owner@quickcourt.com / owner123');
    console.log('Player: john@example.com / player123');
}
main()
    .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map