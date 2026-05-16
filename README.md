# 📝 Peblo AI Notes Workspace

[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.x-lightgrey?style=for-the-badge&logo=express)](https://expressjs.com/)
[![Prisma](https://img.shields.io/badge/Prisma-6.x-2D3748?style=for-the-badge&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791?style=for-the-badge&logo=postgresql)](https://www.postgresql.org/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-2.0-orange?style=for-the-badge&logo=google-gemini)](https://ai.google.dev/)

> **Peblo AI** is a professional, high-performance notes workspace designed for the modern age. It combines a sleek, responsive UI with powerful AI-driven insights, collaborative tools, and robust backend architecture.

---

## ✨ Features

### 💻 Frontend (Client)
- **Modern UI/UX**: Built with Next.js 15, Tailwind CSS, and Framer Motion for smooth transitions.
- **Rich Text Editor**: A professional-grade editor with autosave functionality.
- **AI Assistant Panel**: Real-time interaction with Gemini AI for note-specific queries.
- **Analytics Dashboard**: Visualize your productivity and usage patterns.
- **Dark Mode First**: Premium aesthetic with full responsive support.
- **State Management**: Powered by Zustand for lightweight, efficient state handling.

### ⚙️ Backend (Server)
- **Modular Architecture**: Clean, scalable Express.js structure with dedicated modules.
- **Prisma ORM**: Type-safe database queries with PostgreSQL.
- **Secure Auth**: JWT-based authentication with Refresh/Access token rotation and HTTP-only cookies.
- **AI Integration**: Advanced prompt engineering with Google Gemini API.
- **Rate Limiting**: Protection against abuse using `express-rate-limit` and Redis.
- **Caching**: Performance optimization with Redis for frequent lookups.

### 🤖 AI Capabilities
- **Auto-Summarization**: Generate concise summaries of long notes instantly.
- **Title Generation**: AI-suggested creative and relevant titles based on content.
- **Action Item Extraction**: Automatically turn note content into actionable tasks.
- **Smart Chat**: Context-aware AI assistant that knows the content of your active note.

---

## 🏗️ Architecture

```mermaid
graph TD
    User((User)) -->|HTTPS| Frontend[Next.js Frontend]
    Frontend -->|API Calls| Backend[Express.js Backend]
    Backend -->|Queries| DB[(PostgreSQL + Prisma)]
    Backend -->|Auth/Rate Limit| Redis[(Redis)]
    Backend -->|LLM Requests| Gemini[Google Gemini AI]
    Backend -->|File Storage| Cloudinary[Cloudinary]
```

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL
- Redis
- Google Gemini API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/khadim-husain/peblo-ai-notes-workspace.git
   cd peblo-ai-notes-workspace
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   cp .env.example .env
   # Edit .env with your credentials
   npx prisma generate
   npx prisma db push
   npm run dev
   ```

3. **Frontend Setup**
   ```bash
   cd ../frontend
   npm install
   cp .env.example .env.local
   # Edit .env.local if needed
   npm run dev
   ```

---

## 📖 API Documentation

The backend follows RESTful principles. Base URL: `/api/v1`

| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | Register new user | No |
| `POST` | `/auth/login` | Authenticate & get tokens | No |
| `GET` | `/notes` | Fetch all notes (paginated) | Yes |
| `POST` | `/notes` | Create a new note | Yes |
| `POST` | `/ai/summarize` | Generate summary of a note | Yes |
| `POST` | `/ai/chat` | Chat with AI about a note | Yes |

---

## 🌍 Deployment

### Frontend (Vercel)
1. Push your code to GitHub.
2. Connect your repo to Vercel.
3. Set environment variables from `.env.example`.
4. Deploy!

### Backend (Render / Railway)
1. Create a Web Service and connect your GitHub.
2. Add your `DATABASE_URL` (use Neon.tech for managed PG).
3. Add `REDIS_URL`.
4. Set Build Command: `npm install && npm run build`
5. Set Start Command: `npm start`

---

## 📸 Screenshots

| Dashboard | Editor |
| :---: | :---: |
| ![Dashboard Placeholder](https://via.placeholder.com/800x450?text=Peblo+Dashboard) | ![Editor Placeholder](https://via.placeholder.com/800x450?text=Peblo+Editor) |

| AI Panel | Analytics |
| :---: | :---: |
| ![AI Panel Placeholder](https://via.placeholder.com/800x450?text=AI+Assistant) | ![Analytics Placeholder](https://via.placeholder.com/800x450?text=Productivity+Analytics) |

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Developed with ❤️ by [Khadim Husain](https://github.com/khadim-husain)
# AI-Notes-Workspace
# AI-Notes-Workspace
# AI-Notes-Workspace
# AI-Notes-Workspace
