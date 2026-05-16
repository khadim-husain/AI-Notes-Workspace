# Deployment Guide

Follow these steps to deploy the Peblo AI Notes Workspace to production.

## 1. Database (Neon PostgreSQL)
1. Sign up at [Neon.tech](https://neon.tech/).
2. Create a new project named `peblo-ai`.
3. Copy the **Connection String** (Direct Connection).
4. Save this as `DATABASE_URL` in your environment variables.

## 2. Backend (Render / Railway)

### Using Render:
1. **New Web Service**: Connect your GitHub repository.
2. **Root Directory**: `backend`
3. **Environment**: `Node`
4. **Build Command**: `npm install && npm run build`
5. **Start Command**: `npm start`
6. **Environment Variables**:
   - `DATABASE_URL`: (From Neon)
   - `JWT_SECRET`: (Random 32+ chars)
   - `REDIS_URL`: (From Render's Managed Redis or Upstash)
   - `GEMINI_API_KEY`: (From Google AI Studio)
   - `CLIENT_URL`: Your Vercel frontend URL (once deployed)

## 3. Frontend (Vercel)

1. **New Project**: Select the repository.
2. **Framework Preset**: Next.js
3. **Root Directory**: `frontend`
4. **Environment Variables**:
   - `NEXT_PUBLIC_API_URL`: Your Render backend URL + `/api/v1`
   - `NEXT_PUBLIC_APP_URL`: Your Vercel URL
5. **Deploy!**

---

## 🔧 Production Checklist

- [ ] Ensure `NODE_ENV` is set to `production`.
- [ ] Run `npx prisma db push` against the production database.
- [ ] Verify CORS `ALLOWED_ORIGINS` includes the production frontend URL.
- [ ] Check that `SMTP_PASS` is a valid App Password (if using Gmail).
- [ ] Monitor logs in Render/Vercel for any startup errors.
