-- CreateTable
CREATE TABLE "FootballMatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "footballDataId" INTEGER NOT NULL,
    "utcDate" DATETIME NOT NULL,
    "status" TEXT NOT NULL,
    "matchday" INTEGER,
    "competitionId" INTEGER NOT NULL,
    "competitionCode" TEXT,
    "competitionName" TEXT NOT NULL,
    "homeTeamId" INTEGER NOT NULL,
    "homeTeamName" TEXT NOT NULL,
    "homeTeamShort" TEXT,
    "homeTeamCrest" TEXT,
    "awayTeamId" INTEGER NOT NULL,
    "awayTeamName" TEXT NOT NULL,
    "awayTeamShort" TEXT,
    "awayTeamCrest" TEXT,
    "homeScore" INTEGER,
    "awayScore" INTEGER,
    "lastUpdated" DATETIME,
    "syncedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "FootballMatch_footballDataId_key" ON "FootballMatch"("footballDataId");

-- CreateIndex
CREATE INDEX "FootballMatch_utcDate_idx" ON "FootballMatch"("utcDate");

-- CreateIndex
CREATE INDEX "FootballMatch_competitionCode_utcDate_idx" ON "FootballMatch"("competitionCode", "utcDate");
