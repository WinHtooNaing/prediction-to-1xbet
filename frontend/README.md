# Matchday AI

A responsive football fixtures and match-analysis interface. The fixtures page reads current fixtures from the NestJS API; if the API is unavailable, the UI clearly falls back to sample fixtures. Existing sample predictions remain demo-only. The backend currently supplies fixture data, not AI predictions.

## Stack

- Next.js App Router with TypeScript
- Tailwind CSS 4 and shadcn/ui
- Lucide React and Framer Motion

## Connect the backend

1. Start the NestJS API from `../backend-api` and configure its football-data.org and Turso environment variables as described in that project's README.
2. Set `FOOTBALL_API_URL` in the frontend environment to the API base URL. For local development, copy `.env.example` to `.env.local`; the default URL is `http://localhost:4000/api`.
3. Start the frontend:

   ```bash
   npm install
   npm run dev
   ```

The URL is read only by Next.js server components; the football-data.org token stays in the backend. Fixture lists are cached briefly to reduce calls against the provider quota. A fixture detail page reads its record from the backend after the list has synchronized it.

## Project structure

- `app/` — the fixtures home page and match detail route
- `components/layout/` — shared application shell components
- `components/fixtures/` — fixture browser and cards
- `components/matches/` — match detail and team UI
- `lib/` — locale/theme state, sample fixtures, and server-side API mapping

The application has only two page types: fixture browsing and match detail.

Run production build and lint checks with `npm run build` and `npm run lint`.
