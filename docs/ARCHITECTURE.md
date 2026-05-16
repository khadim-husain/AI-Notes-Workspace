# Project Architecture & Tech Stack

## 🏗️ System Overview

Peblo AI is designed with a **Monolithic Modular Backend** and a **Modern SSR-capable Frontend**. This ensures ease of deployment while maintaining clear separation of concerns.

## 💻 Tech Stack

### Frontend
- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Framer Motion
- **State Management**: Zustand
- **HTTP Client**: Axios with Interceptors (for Auth rotation)
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL
- **Caching/Rate Limit**: Redis
- **Security**: Helmet, CORS, JWT, BcryptJS
- **Logging**: Winston + Morgan

### AI Service
- **Model**: Google Gemini 1.5 Flash / 2.0 / 3.0
- **Integration**: `@google/generative-ai` SDK
- **Features**: Summarization, Action Item Extraction, Contextual Chat, Title Generation.

## 📂 Folder Structure

```text
ai-note/
├── frontend/               # Next.js Application
│   ├── src/
│   │   ├── app/            # Pages and Routing
│   │   ├── components/     # UI Components (AI, Editor, Layout)
│   │   ├── hooks/          # Custom React Hooks
│   │   ├── services/       # API Service Layer
│   │   ├── store/          # Zustand Stores (Auth, Notes, AI)
│   │   └── lib/            # Utilities & Config
├── backend/                # Express Application
│   ├── src/
│   │   ├── modules/        # Domain-driven Modules (Auth, AI, Notes)
│   │   │   ├── ai/         # AI Logic & Services
│   │   │   ├── auth/       # Authentication Logic
│   │   │   └── notes/      # Note Management
│   │   ├── config/         # App Config (Database, Env, Redis)
│   │   ├── middleware/     # Global Middlewares (Error, Auth, Rate Limit)
│   │   └── utils/          # Shared Helpers
│   └── prisma/             # Database Schema & Migrations
```

## 🔐 Security Implementation

1. **JWT Rotation**: Access tokens (short-lived) and Refresh tokens (long-lived, stored in HTTP-only cookies).
2. **Rate Limiting**: Tiered limiting (Auth endpoints vs Standard API).
3. **Validation**: Zod schema validation for all incoming requests.
4. **Environment Isolation**: Strict `.env` usage for all secrets.
