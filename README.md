# Debook Backend

A high-performing, maintainable, and scalable backend for a social network application built with Node.js, TypeScript, Express, and PostgreSQL.

## Features

- ✅ **Interaction System**: Like functionality on posts with duplicate prevention
- ✅ **Notification Flow**: Asynchronous notification system using Bull queue with Redis
- ✅ **Performance Optimized**: Efficient database queries with proper indexes and counter calculations
- ✅ **Idempotent Operations**: Handles duplicate requests gracefully
- ✅ **Clean Architecture**: Thin controllers, service layer, and repository pattern
- ✅ **Type Safety**: Full TypeScript implementation
- ✅ **Database Migrations**: TypeORM migrations for schema management
- ✅ **Testing**: Unit tests and integration tests included
- ✅ **Docker Support**: Easy setup with Docker Compose

## Tech Stack

- **Runtime**: Node.js 18+
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL 15
- **ORM**: TypeORM
- **Queue**: Bull (Redis-based)
- **Testing**: Jest + Supertest

## Architecture

The codebase follows a clean, modular architecture:

```
src/
├── config/          # Configuration files (database, queue)
├── entities/        # TypeORM entities (Post, Like, Notification)
├── repositories/    # Data access layer
├── services/        # Business logic layer
├── controllers/     # Thin controllers (request/response handling)
├── middleware/      # Express middleware (auth, etc.)
├── routes/          # API route definitions
├── workers/         # Background job workers
├── migrations/      # Database migrations
└── __tests__/       # Test files
```

### Key Design Decisions

1. **Repository Pattern**: Separates data access logic from business logic
2. **Service Layer**: Contains all business logic and orchestration
3. **Thin Controllers**: Controllers only handle HTTP concerns
4. **Async Notifications**: Uses Bull queue to process notifications asynchronously
5. **Database Constraints**: Unique constraint on (postId, userId) prevents duplicate likes at DB level
6. **Efficient Queries**: Uses COUNT queries instead of loading all relationships

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis (for queue processing)
- Docker and Docker Compose (optional, for easy setup)

## Quick Start with Docker

1. **Clone the repository** (if applicable)

2. **Start services**:
   ```bash
   docker-compose up -d
   ```

   This will:
   - Start PostgreSQL database
   - Start Redis server
   - Build and start the application
   - Run database migrations automatically

3. **The API will be available at**: `http://localhost:3000`

## Manual Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set up environment variables**:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database and Redis credentials.

3. **Start PostgreSQL and Redis**:
   - Ensure PostgreSQL is running on port 5432
   - Ensure Redis is running on port 6379

4. **Run database migrations**:
   ```bash
   npm run migration:run
   ```

5. **Start the development server**:
   ```bash
   npm run dev
   ```

6. **In a separate terminal, start the notification worker** (if running manually):
   The worker starts automatically with the main server, but in production you might want to run it separately.

## API Endpoints

### Authentication

All endpoints require the `x-user-id` header with a valid UUID:
```
x-user-id: 550e8400-e29b-41d4-a716-446655440000
```

### 1. Get Post with Counters

**GET** `/v1/posts/:id`

Returns a post with its like and comment counters.

**Response**:
```json
{
  "id": "660e8400-e29b-41d4-a716-446655440000",
  "content": "This is a post",
  "authorId": "770e8400-e29b-41d4-a716-446655440000",
  "likesCount": 5,
  "commentsCount": 0,
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

### 2. Like a Post

**POST** `/v1/posts/:id/like`

Creates a like interaction on a post. Idempotent - returns success if already liked.

**Response**:
```json
{
  "message": "Post liked successfully",
  "liked": true
}
```

**Error Responses**:
- `401`: Missing or invalid `x-user-id` header
- `404`: Post not found
- `200`: Already liked (idempotent behavior)

## Database Schema

### Posts
- `id` (UUID, Primary Key)
- `content` (TEXT)
- `authorId` (UUID, Indexed)
- `createdAt`, `updatedAt` (Timestamps)

### Likes
- `id` (UUID, Primary Key)
- `postId` (UUID, Foreign Key → Posts, Indexed)
- `userId` (UUID, Indexed)
- `createdAt` (Timestamp)
- **Unique Constraint**: (`postId`, `userId`) - prevents duplicate likes

### Notifications
- `id` (UUID, Primary Key)
- `userId` (UUID, Indexed) - recipient
- `actorId` (UUID) - user who performed action
- `postId` (UUID)
- `type` (ENUM: 'like', 'comment')
- `read` (Boolean, Indexed)
- `createdAt` (Timestamp)

## Performance Optimizations

1. **Database Indexes**:
   - Posts: `authorId`
   - Likes: `postId`, `userId`, unique constraint on (`postId`, `userId`)
   - Notifications: `userId`, `read`

2. **Efficient Counter Queries**:
   - Uses `COUNT()` queries instead of loading all relationships
   - Avoids N+1 query problems

3. **Asynchronous Processing**:
   - Notifications are processed in background queue
   - API responses are not blocked by notification creation

## Testing

Run tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

### Test Coverage

- **Unit Tests**: Service layer logic (idempotency, business rules)
- **Integration Tests**: API endpoint behavior

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run migration:generate` - Generate a new migration
- `npm run migration:run` - Run pending migrations
- `npm run migration:revert` - Revert last migration

## Development

### Creating a New Migration

```bash
npm run migration:generate src/migrations/MigrationName
```

### Project Structure Best Practices

- **Controllers**: Handle HTTP requests/responses only
- **Services**: Contain business logic and orchestration
- **Repositories**: Handle all database operations
- **Entities**: Define database schema
- **Middleware**: Reusable request processing logic

## Production Considerations

1. **Environment Variables**: Ensure all sensitive data is in environment variables
2. **Database Connection Pooling**: Configured via TypeORM
3. **Rate Limiting**: Implemented with `express-rate-limit`
4. **Security**: Helmet.js for security headers
5. **Error Handling**: Centralized error handling middleware
6. **Logging**: Consider adding structured logging (Winston, Pino)
7. **Monitoring**: Add health checks and monitoring endpoints

## License

ISC

