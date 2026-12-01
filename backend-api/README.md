# Football Prediction API

NestJS API for football fixtures. It keeps the football-data.org token on the server and stores synchronized match data in a local SQLite database through Prisma.

## Setup

1. If `.env.local` does not already exist, copy `.env.example` to `.env.local`.
2. Set `FOOTBALL_API_TOKEN` to your football-data.org API token.
3. Set `GROQ_API_KEY` to your Groq API key. Keep it in the backend `.env.local`; never add it to frontend environment variables or client code. `GROQ_MODEL` is optional and defaults to `openai/gpt-oss-20b`.
4. Set `SQLITE_DATABASE_URL=file:./prisma/dev.db` in `.env.local`. This stores the SQLite database at `prisma/dev.db`.
5. Install dependencies and generate Prisma Client:

   ```bash
   npm install
   npm run db:generate
   ```

6. Apply the checked-in database migrations to SQLite:

   ```bash
   npm run db:deploy
   ```

   The command creates the local database file if needed.

7. Start the API:

   ```bash
   npm run start:dev
   ```

The API listens on port `4000` by default. `FRONTEND_ORIGIN` controls the allowed browser origin and defaults to `http://localhost:3000`.

## Endpoints

- `GET /api/health` — verifies the API and SQLite database are available.
- `GET /api/football/fixtures?dateFrom=YYYY-MM-DD&dateTo=YYYY-MM-DD&competition=PL` — fetches fixtures from football-data.org, upserts them into SQLite, and returns the saved rows. All query parameters are optional.
- `GET /api/football/fixtures/:footballDataId` — returns a previously synchronized fixture.
- `GET /api/football/fixtures/:footballDataId/prediction` — generates a Groq prediction for an upcoming fixture on first request, saves it in SQLite, and returns the saved prediction on later requests.

The fixtures endpoint uses the football-data.org v4 API and its `X-Auth-Token` header. Provider credentials are never sent to the frontend. Requests can use the provider's rate quota; avoid repeatedly syncing the same date range.

Predictions use only the fixture's competition, teams, and kickoff time; recent form, injuries, odds, and standings are not provided to Groq. They are rough estimates, not calibrated forecasts or betting advice. Existing predictions are reused and are not regenerated automatically.

## Database commands

- `npm run db:validate` — validate the Prisma schema.
- `npm run db:generate` — generate the Prisma Client.
- `npm run db:migrate` — create and apply a development migration.
- `npm run db:deploy` — apply committed migrations to the configured database.

SQLite database files are local development data and are excluded from Git. The previous Postgres migration has been replaced with a SQLite migration.

## Checks

```bash
npm run lint
npm test
npm run build
```
