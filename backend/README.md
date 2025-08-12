# QuickCourt Backend API

A comprehensive backend system for the QuickCourt sports facility booking platform, built with Node.js, Express, TypeScript, and PostgreSQL.

## 🚀 Features

- **User Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Player, Owner, Admin)
  - Email verification system
  - Password reset functionality

- **Venue Management**
  - CRUD operations for sports venues
  - Advanced filtering and search
  - Location-based venue discovery
  - Image upload support

- **Court Booking System**
  - Real-time availability checking
  - Conflict detection and prevention
  - Dynamic pricing (peak/off-peak hours)
  - Booking management and cancellation

- **Community Features**
  - Organize and join community matches
  - Skill-based matchmaking
  - Real-time match updates
  - Match chat system

- **Review & Rating System**
  - Venue ratings and comments
  - Review validation (only after booking)
  - Rating statistics and analytics

- **Admin Dashboard**
  - Comprehensive analytics
  - User and venue management
  - Revenue tracking
  - System monitoring

- **Real-time Features**
  - Live booking updates
  - Instant notifications
  - Real-time chat
  - Live availability updates

## 🛠️ Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis
- **Real-time**: Socket.io
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **File Storage**: AWS S3 (configurable)
- **Email**: SendGrid (configurable)
- **Payment**: Stripe (configurable)

## 📋 Prerequisites

- Node.js 18+ 
- PostgreSQL 14+
- Redis 6+
- npm or pnpm

## 🚀 Quick Start

### 1. Clone and Install Dependencies

```bash
cd backend
npm install
# or
pnpm install
```

### 2. Environment Setup

Copy the environment file and configure your variables:

```bash
cp env.example .env
```

Update `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/quickcourt_db"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-secret-key"

# Server
PORT=3001
NODE_ENV="development"
```

### 3. Database Setup

```bash
# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# (Optional) Seed database with sample data
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3001`

## 📚 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/forgot-password` - Password reset request
- `POST /api/auth/refresh-token` - Token refresh

### Venue Endpoints

- `GET /api/venues` - List venues with filtering
- `GET /api/venues/:id` - Get venue details
- `POST /api/venues` - Create venue (Owner only)
- `PUT /api/venues/:id` - Update venue (Owner only)
- `DELETE /api/venues/:id` - Delete venue (Owner only)
- `GET /api/venues/search/nearby` - Location-based search

### Booking Endpoints

- `GET /api/bookings/available-slots` - Check availability
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my-bookings` - User's bookings
- `PUT /api/bookings/:id` - Update booking
- `POST /api/bookings/:id/cancel` - Cancel booking

### Community Match Endpoints

- `GET /api/matches` - List matches
- `POST /api/matches` - Create match
- `POST /api/matches/:id/join` - Join match
- `POST /api/matches/:id/leave` - Leave match
- `PUT /api/matches/:id` - Update match

### Admin Endpoints

- `GET /api/admin/analytics` - System analytics
- `GET /api/admin/users` - User management
- `GET /api/admin/venues` - Venue management
- `GET /api/admin/revenue` - Revenue analytics

## 🗄️ Database Schema

The system uses a relational database with the following main entities:

- **Users**: Players, venue owners, and administrators
- **Venues**: Sports facilities with multiple courts
- **Courts**: Individual playing areas within venues
- **TimeSlots**: Available time periods for booking
- **Bookings**: User reservations for courts
- **CommunityMatches**: Organized sports events
- **Reviews**: User ratings and comments for venues

## 🔐 Security Features

- JWT token authentication
- Role-based access control
- Input validation with Zod
- SQL injection prevention (Prisma)
- Rate limiting
- CORS configuration
- Helmet security headers

## 🚀 Deployment

### Production Build

```bash
npm run build
npm start
```

### Docker Deployment

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 3001
CMD ["npm", "start"]
```

### Environment Variables for Production

```env
NODE_ENV="production"
DATABASE_URL="your-production-db-url"
REDIS_URL="your-production-redis-url"
JWT_SECRET="your-production-jwt-secret"
CORS_ORIGIN="https://yourdomain.com"
```

## 📊 Monitoring & Health Checks

- Health check endpoint: `GET /health`
- Request logging with Morgan
- Error tracking and logging
- Performance monitoring ready

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run db:migrate   # Run database migrations
npm run db:generate  # Generate Prisma client
npm run db:studio    # Open Prisma Studio
npm run test         # Run tests
npm run lint         # Lint code
npm run format       # Format code
```

### Code Structure

```
src/
├── config/          # Database and Redis configuration
├── middleware/      # Authentication and error handling
├── routes/          # API route handlers
├── socket/          # Real-time Socket.io handlers
└── index.ts         # Main server file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the API documentation
- Review the error logs

## 🔮 Roadmap

- [ ] Payment integration (Stripe)
- [ ] Email service integration
- [ ] File upload service
- [ ] Advanced analytics
- [ ] Mobile app API
- [ ] Webhook system
- [ ] Multi-language support
- [ ] Advanced search filters
- [ ] Recommendation system
- [ ] Social features 