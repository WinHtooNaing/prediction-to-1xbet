# Football Prediction API

NestJS API for football fixtures. It keeps provider credentials on the server and stores synchronized match data in a Turso libSQL database through Prisma.

## Setup

1. If `.env.local` does not already exist, copy `.env.example` to `.env.local`.
2. Set `FOOTBALL_API_TOKEN` to your football-data.org API token.
3. Set `GROQ_API_KEY` to your Groq API key. Keep it in the backend `.env.local`; never add it to frontend environment variables or client code. `GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`.
4. Create a Turso database and set `TURSO_DATABASE_URL` in `.env.local` to its `libsql://` URL. Add a database auth token as `TURSO_AUTH_TOKEN`; keep both values on the backend.
5. Install dependencies and generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

6. Apply the checked-in SQL migrations to Turso using the Turso CLI (Prisma Migrate does not deploy directly to Turso). For a new, empty database:

   ```bash
   turso db shell prediction-winhtoonaing < prisma/migrations/20261130101000_init/migration.sql
   turso db shell prediction-winhtoonaing < prisma/migrations/20261130123000_match_predictions/migration.sql
   ```

   Do not reapply migrations to a database that already has these tables/columns.

7. Start the API:

   ```bash
   npm run start:dev
   ```

The API listens on port `4000` by default. `FRONTEND_ORIGIN` controls the allowed browser origin and defaults to `http://localhost:3000`.

## Endpoints

- `GET /api/health` — verifies the API and Turso database are available.
- `GET /api/football/fixtures?dateFrom=YYYY-MM-DD&dateTo=YYYY-MM-DD&competition=PL` — fetches fixtures from football-data.org, upserts them into Turso, and returns the saved rows. All query parameters are optional.
- `GET /api/football/fixtures/:footballDataId` — returns a previously synchronized fixture.
- `GET /api/football/fixtures/:footballDataId/prediction` — generates a Groq prediction for an upcoming fixture on first request, saves it in Turso, and returns the saved prediction on later requests.

The fixtures endpoint uses the football-data.org v4 API and its `X-Auth-Token` header. Provider credentials are never sent to the frontend. Requests can use the provider's rate quota; avoid repeatedly syncing the same date range.

Predictions use only the fixture's competition, teams, and kickoff time; recent form, injuries, odds, and standings are not provided to Groq. They are rough estimates, not calibrated forecasts or betting advice. Existing predictions are reused and are not regenerated automatically.

## Database commands

- `npm run db:validate` — validate the Prisma schema.
- `npm run db:generate` — generate the Prisma Client.
- `npm run db:migrate` — create a migration against the local SQLite database. Apply generated SQL to Turso with `turso db shell <database-name> < path/to/migration.sql`.

Existing local SQLite data is not copied automatically; import it into Turso separately if you need to retain it.

## Checks

```bash
npm run lint
npm test
npm run build
```
