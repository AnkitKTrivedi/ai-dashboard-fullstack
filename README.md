# AI Dashboard

This bundle contains a full-stack AI Dashboard with:

- Backend: Node.js + Apollo GraphQL + MongoDB + JWT Auth + OpenAI
- Frontend: React + Vite + Tailwind + Recharts
- Features: Add Metric form, dashboard, AI chat panel (OpenAI)

## Quick start

1. Backend:

   - cd backend
   - cp .env.example .env (fill OPENAI_API_KEY and MONGO_URI and JWT_SECRET)
   - npm install
   - npm run dev

2. Frontend:
   - cd frontend
   - npm install
   - npm run dev

Open the frontend dev URL shown by Vite.

Note: This project is a starter and focused on functionality. For production, secure JWT storage with HttpOnly cookies, use CORS settings carefully, and add rate limits for OpenAI usage.
