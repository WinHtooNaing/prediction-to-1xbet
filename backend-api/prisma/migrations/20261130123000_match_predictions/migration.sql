-- Store generated match predictions so detail-page visits reuse existing results.
ALTER TABLE "FootballMatch" ADD COLUMN "predictionJson" TEXT;
ALTER TABLE "FootballMatch" ADD COLUMN "predictionGeneratedAt" DATETIME;
