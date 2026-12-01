import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { FootballPredictionService } from './football-prediction.service.js';
import { GroqPredictionGenerator } from './groq-prediction.generator.js';

describe('FootballPredictionService', () => {
  let service: FootballPredictionService;
  let generator: { generate: ReturnType<typeof vi.fn> };
  let prisma: {
    footballMatch: {
      findUnique: ReturnType<typeof vi.fn>;
      update: ReturnType<typeof vi.fn>;
    };
  };
  let match: Record<string, unknown>;

  beforeEach(async () => {
    match = {
      footballDataId: 101,
      competitionName: 'Premier League',
      utcDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      status: 'SCHEDULED',
      homeTeamName: 'Arsenal',
      awayTeamName: 'Chelsea',
      predictionJson: null,
      predictionGeneratedAt: null,
    };
    generator = {
      generate: vi.fn().mockResolvedValue({
        homeWin: 50,
        draw: 30,
        awayWin: 20,
        confidence: 60,
        pick: 'HOME',
        score: '2-1',
        analysis: 'A cautious preview using only the supplied fixture details.',
        insights: [
          'Arsenal are the home side.',
          'Chelsea are the away side.',
          'The match is in the Premier League.',
        ],
      }),
    };
    prisma = {
      footballMatch: {
        findUnique: vi.fn().mockResolvedValue(match),
        update: vi.fn().mockResolvedValue(undefined),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FootballPredictionService,
        { provide: PrismaService, useValue: prisma },
        { provide: GroqPredictionGenerator, useValue: generator },
      ],
    }).compile();

    service = module.get(FootballPredictionService);
  });

  it('generates and persists a prediction for an upcoming fixture', async () => {
    const prediction = await service.getOrGenerate(101);

    expect(prediction.prediction).toMatchObject({
      homeWin: 50,
      draw: 30,
      awayWin: 20,
      pick: 'Arsenal',
      score: '2 – 1',
    });
    expect(prediction.generatedAt).toEqual(expect.any(String));
    expect(prisma.footballMatch.update).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { footballDataId: 101 },
        data: expect.objectContaining({
          predictionJson: JSON.stringify(prediction),
          predictionGeneratedAt: expect.any(Date),
        }),
      }),
    );
  });

  it('returns a persisted prediction without calling Groq again', async () => {
    const stored = {
      prediction: {
        homeWin: 50,
        draw: 30,
        awayWin: 20,
        confidence: 60,
        pick: 'Arsenal',
        score: '2 – 1',
      },
      analysis: 'Saved analysis.',
      insights: ['Insight one', 'Insight two', 'Insight three'],
    };
    const generatedAt = new Date();
    match = {
      ...match,
      predictionJson: JSON.stringify(stored),
      predictionGeneratedAt: generatedAt,
    };
    prisma.footballMatch.findUnique.mockResolvedValue(match);

    await expect(service.getOrGenerate(101)).resolves.toEqual({
      ...stored,
      generatedAt: generatedAt.toISOString(),
    });
    expect(generator.generate).not.toHaveBeenCalled();
  });

  it('shares in-flight generation for concurrent requests', async () => {
    let resolveGeneration:
      | ((value: Awaited<ReturnType<typeof generator.generate>>) => void)
      | undefined;
    generator.generate.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveGeneration = resolve;
        }),
    );

    const first = service.getOrGenerate(101);
    const second = service.getOrGenerate(101);
    await vi.waitFor(() => {
      expect(generator.generate).toHaveBeenCalledOnce();
    });
    resolveGeneration?.({
      homeWin: 50,
      draw: 30,
      awayWin: 20,
      confidence: 60,
      pick: 'HOME',
      score: '2-1',
      analysis: 'A cautious preview using only the supplied fixture details.',
      insights: [
        'Arsenal are the home side.',
        'Chelsea are the away side.',
        'The match is in the Premier League.',
      ],
    });

    await expect(Promise.all([first, second])).resolves.toHaveLength(2);
    expect(prisma.footballMatch.update).toHaveBeenCalledOnce();
  });

  it('rejects unknown and non-upcoming fixtures', async () => {
    prisma.footballMatch.findUnique.mockResolvedValueOnce(null);
    await expect(service.getOrGenerate(999)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    prisma.footballMatch.findUnique.mockResolvedValueOnce({
      ...match,
      status: 'FINISHED',
    });
    await expect(service.getOrGenerate(101)).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(generator.generate).not.toHaveBeenCalled();
  });
});
