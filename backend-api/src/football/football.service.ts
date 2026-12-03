import {
  BadRequestException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { FootballDataClient } from './football-data.client.js';
import type { FootballMatchQueryDto } from './dto/football-match-query.dto.js';
import type { FootballDataMatch } from './football-data.types.js';

const fixtureSelect = {
  footballDataId: true,
  utcDate: true,
  status: true,
  matchday: true,
  competitionCode: true,
  competitionName: true,
  homeTeamId: true,
  homeTeamName: true,
  homeTeamShort: true,
  homeTeamCrest: true,
  awayTeamId: true,
  awayTeamName: true,
  awayTeamShort: true,
  awayTeamCrest: true,
  homeScore: true,
  awayScore: true,
} as const;

function toDatabaseMatch(match: FootballDataMatch) {
  return {
    footballDataId: match.id,
    utcDate: new Date(match.utcDate),
    status: match.status,
    matchday: match.matchday,
    competitionId: match.competition.id,
    competitionCode: match.competition.code,
    competitionName: match.competition.name,
    homeTeamId: match.homeTeam.id,
    homeTeamName: match.homeTeam.name,
    homeTeamShort: match.homeTeam.shortName,
    homeTeamCrest: match.homeTeam.crest,
    awayTeamId: match.awayTeam.id,
    awayTeamName: match.awayTeam.name,
    awayTeamShort: match.awayTeam.shortName,
    awayTeamCrest: match.awayTeam.crest,
    homeScore: match.score?.fullTime?.home ?? null,
    awayScore: match.score?.fullTime?.away ?? null,
    lastUpdated: match.lastUpdated ? new Date(match.lastUpdated) : null,
    syncedAt: new Date(),
  };
}

@Injectable()
export class FootballService {
  private readonly logger = new Logger(FootballService.name);

  constructor(
    private readonly footballData: FootballDataClient,
    private readonly prisma: PrismaService,
  ) {}

  async syncMatches(query: FootballMatchQueryDto) {
    if (query.dateFrom && query.dateTo && query.dateFrom > query.dateTo) {
      throw new BadRequestException(
        'dateFrom must be before or equal to dateTo.',
      );
    }

    const providerMatches = await this.footballData.getMatches(query);
    const matches = providerMatches.filter(
      (match) => match.status.trim().toUpperCase() !== 'FINISHED',
    );
    try {
      if (matches.length > 0) {
        await this.prisma.$transaction(
          matches.map((match) =>
            this.prisma.footballMatch.upsert({
              where: { footballDataId: match.id },
              create: toDatabaseMatch(match),
              update: toDatabaseMatch(match),
            }),
          ),
        );
      }

      return await this.prisma.footballMatch.findMany({
        where: {
          footballDataId: { in: matches.map((match) => match.id) },
        },
        select: fixtureSelect,
        orderBy: { utcDate: 'asc' },
      });
    } catch (error) {
      this.logDatabaseFailure(error, 'fixture synchronization');
      throw new ServiceUnavailableException(
        'Fixture storage is unavailable. Check TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, and apply any pending SQL migrations with the Turso CLI.',
      );
    }
  }

  async findMatch(footballDataId: number) {
    try {
      const match = await this.prisma.footballMatch.findUnique({
        where: { footballDataId },
        select: fixtureSelect,
      });
      return match?.status.trim().toUpperCase() === 'FINISHED' ? null : match;
    } catch (error) {
      this.logDatabaseFailure(error, 'fixture lookup');
      throw new ServiceUnavailableException(
        'Fixture storage is unavailable. Check TURSO_DATABASE_URL and TURSO_AUTH_TOKEN, and apply any pending SQL migrations with the Turso CLI.',
      );
    }
  }

  private logDatabaseFailure(error: unknown, operation: string) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    this.logger.error(
      `Turso database ${operation} failed (${errorName}). Check TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, and applied migrations.`,
    );
  }
}
