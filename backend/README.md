# Peblo AI Notes Workspace - Backend

Production-grade, scalable backend for an AI-powered collaborative notes workspace.

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Auth**: JWT (Access + Refresh tokens), Bcrypt
- **AI**: Google Gemini 1.5 Pro
- **Storage**: Cloudinary
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Realtime**: Socket.io
- **Logging**: Winston & Morgan
- **Testing**: Jest & Supertest

## Getting Started

### Prerequisites

- Node.js (v18+)
- PostgreSQL
- Redis
- Gemini API Key
- Cloudinary Account

### Installation

1. Clone the repository
2. Navigate to the `backend` directory:
   ```bash
   cd backend
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
5. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```
6. Seed the database:
   ```bash
   npm run seed
   ```
7. Start the development server:
   ```bash
   npm run dev
   ```

### Running with Docker

```bash
docker-compose up --build
```

## API Documentation

Once the server is running, you can access the Swagger documentation at:
`http://localhost:5000/api-docs`

## Features

- **Authentication**: Secure signup, login, logout, password reset, and email verification.
- **Notes Management**: Full CRUD with search, filtering, tags, categories, archiving, and pinning.
- **AI Features**: Powered by Gemini API for summaries, title suggestions, action items, and writing improvement.
- **Realtime**: Live collaboration structure with Socket.io (typing indicators, presence).
- **Public Sharing**: Share notes via unique tokens with visibility controls.
- **Analytics**: Comprehensive dashboard stats and AI usage tracking.
- **Security**: Helmet, Rate limiting, CORS, and Zod validation.

## License

MIT
