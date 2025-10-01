# Travel Agent CRM Mock Server

This is a mock server for the Travel Agent CRM mobile application, built with Express.js, MongoDB, and Prisma.

## Features

- **Authentication**: JWT-based authentication with registration and login
- **Database**: MongoDB with Prisma ORM
- **API Endpoints**: Complete CRUD operations for all CRM entities
- **Mock Data**: Seeded with sample data for development

## Database Schema

The server implements the same schema as the original Supabase migration:

- **Profiles**: User profile information
- **Clients**: Travel agent's client information
- **Destinations**: Master list of travel destinations
- **Bookings**: Client bookings and trip details
- **Commissions**: Agent commissions from bookings
- **Tasks**: Task and reminder management
- **Interactions**: Communication log with clients

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Installation

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables:
   ```bash
   cp env.example .env
   ```

4. Update the `.env` file with your configuration:
   ```env
   DATABASE_URL="mongodb://localhost:27017/travel-crm"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   PORT=3001
   NODE_ENV=development
   CORS_ORIGIN="http://localhost:8081"
   ```

5. Generate Prisma client:
   ```bash
   npm run db:generate
   ```

6. Push the schema to your database:
   ```bash
   npm run db:push
   ```

7. Seed the database with sample data:
   ```bash
   npm run db:seed
   ```

8. Start the server:
   ```bash
   npm run dev
   ```

The server will start on `http://localhost:3001` by default.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/profile` - Get user profile
- `PUT /api/profile` - Update user profile

### Clients
- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create new client
- `PUT /api/clients/:id` - Update client
- `DELETE /api/clients/:id` - Delete client

### Destinations
- `GET /api/destinations` - Get all destinations

### Bookings
- `GET /api/bookings` - Get all bookings
- `POST /api/bookings` - Create new booking
- `PUT /api/bookings/:id` - Update booking
- `DELETE /api/bookings/:id` - Delete booking

### Commissions
- `GET /api/commissions` - Get all commissions
- `POST /api/commissions` - Create new commission
- `PUT /api/commissions/:id` - Update commission
- `DELETE /api/commissions/:id` - Delete commission

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics

### Health Check
- `GET /api/health` - Server health check

## Development

### Scripts

- `npm run dev` - Start development server with nodemon
- `npm start` - Start production server
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:seed` - Seed database with sample data

### Database Management

The server uses Prisma for database management. You can:

1. Modify the schema in `prisma/schema.prisma`
2. Run `npm run db:push` to apply changes
3. Run `npm run db:seed` to refresh sample data

### Authentication

The server uses JWT tokens for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

## Production Deployment

For production deployment:

1. Set `NODE_ENV=production`
2. Use a secure JWT secret
3. Configure proper CORS origins
4. Use a production MongoDB instance
5. Set up proper logging and monitoring

## Troubleshooting

### Common Issues

1. **Database Connection Error**: Ensure MongoDB is running and the connection string is correct
2. **CORS Error**: Check that the CORS_ORIGIN matches your client URL
3. **JWT Error**: Ensure the JWT_SECRET is set and consistent

### Logs

The server logs errors to the console. Check the terminal output for detailed error messages.

## API Client Integration

The mobile app uses the `apiClient` from `lib/api.ts` to communicate with this server. The client handles:

- Authentication token management
- Request/response formatting
- Error handling
- Type safety with TypeScript interfaces
