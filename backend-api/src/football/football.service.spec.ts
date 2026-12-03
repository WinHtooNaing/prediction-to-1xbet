import {
  BadRequestException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { FootballDataClient } from './football-data.client.js';
import { FootballService } from './football.service.js';

describe('FootballService', () => {
  let service: FootballService;
  let footballData: { getMatches: ReturnType<typeof vi.fn> };
  let prisma: {
    $transaction: ReturnType<typeof vi.fn>;
    footballMatch: {
      upsert: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      findUnique: ReturnType<typeof vi.fn>;
    };
  };

  beforeEach(async () => {
    footballData = {
      getMatches: vi.fn().mockResolvedValue([
        {
          id: 101,
          utcDate: '2026-11-30T20:00:00Z',
          status: 'SCHEDULED',
          matchday: 14,
          lastUpdated: null,
          competition: { id: 2021, code: 'PL', name: 'Premier League' },
          homeTeam: { id: 1, name: 'Arsenal', shortName: 'Arsenal' },
          awayTeam: { id: 2, name: 'Chelsea', shortName: 'Chelsea' },
          score: { fullTime: { home: null, away: null } },
        },
      ]),
    };

    prisma = {
      $transaction: vi.fn((operations: Promise<unknown>[]) =>
        Promise.all(operations),
      ),
      footballMatch: {
        upsert: vi.fn(({ create }: { create: object }) =>
          Promise.resolve(create),
        ),
        findMany: vi.fn().mockResolvedValue([{ footballDataId: 101 }]),
        findUnique: vi.fn().mockResolvedValue(null),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FootballService,
        { provide: FootballDataClient, useValue: footballData },
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get(FootballService);
  });

  it('upserts provider matches then returns the persisted records', async () => {
    await expect(
      service.syncMatches({
        dateFrom: '2026-11-30',
        dateTo: '2026-12-01',
        competition: 'PL',
      }),
    ).resolves.toEqual([{ footballDataId: 101 }]);

    expect(prisma.$transaction).toHaveBeenCalledOnce();
    expect(prisma.footballMatch.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { footballDataId: 101 },
        create: expect.objectContaining({
          competitionCode: 'PL',
          homeTeamName: 'Arsenal',
          awayTeamName: 'Chelsea',
          homeScore: null,
          awayScore: null,
        }),
      }),
    );
  });

  it('rejects reversed date ranges before calling the provider', async () => {
    await expect(
      service.syncMatches({
        dateFrom: '2026-12-01',
        dateTo: '2026-11-30',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(footballData.getMatches).not.toHaveBeenCalled();
  });

  it('does not upsert or return finished matches', async () => {
    footballData.getMatches.mockResolvedValue([
      {
        id: 102,
        utcDate: '2026-11-30T18:00:00Z',
        status: 'FINISHED',
        matchday: 14,
        lastUpdated: null,
        competition: { id: 2021, code: 'PL', name: 'Premier League' },
        homeTeam: { id: 1, name: 'Arsenal', shortName: 'Arsenal' },
        awayTeam: { id: 2, name: 'Chelsea', shortName: 'Chelsea' },
        score: { fullTime: { home: 2, away: 1 } },
      },
    ]);
    prisma.footballMatch.findMany.mockResolvedValue([]);

    await expect(service.syncMatches({})).resolves.toEqual([]);

    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('does not return a finished match by id', async () => {
    prisma.footballMatch.findUnique.mockResolvedValue({
      footballDataId: 102,
      status: 'FINISHED',
    });

    await expect(service.findMatch(102)).resolves.toBeNull();
  });

  it('returns an actionable service-unavailable error when database writes fail', async () => {
    prisma.$transaction.mockRejectedValue(
      new Error('database connection failed'),
    );

    await expect(service.syncMatches({})).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });
});
