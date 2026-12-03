import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { GroqPredictionGenerator } from './groq-prediction.generator.js';
import type {
  GeneratedMatchPrediction,
  MatchPrediction,
  PredictionModelOutput,
} from './prediction.types.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isPercentage(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}

function decodeCachedPrediction(
  serialized: string | null,
  generatedAt: Date | null,
): GeneratedMatchPrediction | null {
  if (!serialized || !generatedAt) {
    return null;
  }

  try {
    const value: unknown = JSON.parse(serialized);
    if (!isRecord(value) || !isRecord(value.prediction)) {
      return null;
    }
    const prediction = value.prediction;
    if (
      !isPercentage(prediction.homeWin) ||
      !isPercentage(prediction.draw) ||
      !isPercentage(prediction.awayWin) ||
      prediction.homeWin + prediction.draw + prediction.awayWin !== 100 ||
      !isPercentage(prediction.confidence) ||
      typeof prediction.score !== 'string' ||
      !/^\d{1,2} – \d{1,2}$/.test(prediction.score) ||
      typeof prediction.pick !== 'string' ||
      prediction.pick.length === 0 ||
      typeof value.analysis !== 'string' ||
      !Array.isArray(value.insights) ||
      value.insights.length !== 3 ||
      !value.insights.every(
        (insight) => typeof insight === 'string' && insight.length > 0,
      )
    ) {
      return null;
    }
    return {
      prediction: {
        homeWin: prediction.homeWin,
        draw: prediction.draw,
        awayWin: prediction.awayWin,
        confidence: prediction.confidence,
        pick: prediction.pick,
        score: prediction.score,
      },
      analysis: value.analysis,
      insights: value.insights,
      generatedAt: generatedAt.toISOString(),
    };
  } catch {
    return null;
  }
}

function toResponse(
  output: PredictionModelOutput,
  homeTeamName: string,
  awayTeamName: string,
  generatedAt: Date,
): GeneratedMatchPrediction {
  const pick = {
    HOME: homeTeamName,
    DRAW: 'Draw',
    AWAY: awayTeamName,
  }[output.pick];
  const prediction: MatchPrediction = {
    homeWin: output.homeWin,
    draw: output.draw,
    awayWin: output.awayWin,
    confidence: output.confidence,
    pick,
    score: output.score.replace('-', ' – '),
  };
  return {
    prediction,
    analysis: output.analysis,
    insights: output.insights,
    generatedAt: generatedAt.toISOString(),
  };
}

@Injectable()
export class FootballPredictionService {
  private readonly logger = new Logger(FootballPredictionService.name);
  private readonly inFlight = new Map<
    number,
    Promise<GeneratedMatchPrediction>
  >();

  constructor(
    private readonly prisma: PrismaService,
    private readonly generator: GroqPredictionGenerator,
  ) {}

  async getOrGenerate(
    footballDataId: number,
  ): Promise<GeneratedMatchPrediction> {
    const activeRequest = this.inFlight.get(footballDataId);
    if (activeRequest) {
      return activeRequest;
    }

    const request = this.generateAndPersist(footballDataId);
    this.inFlight.set(footballDataId, request);
    try {
      return await request;
    } finally {
      if (this.inFlight.get(footballDataId) === request) {
        this.inFlight.delete(footballDataId);
      }
    }
  }

  private async generateAndPersist(
    footballDataId: number,
  ): Promise<GeneratedMatchPrediction> {
    let match: Awaited<
      ReturnType<PrismaService['footballMatch']['findUnique']>
    >;
    try {
      match = await this.prisma.footballMatch.findUnique({
        where: { footballDataId },
      });
    } catch (error) {
      this.logDatabaseFailure(error, 'prediction fixture lookup');
      throw new ServiceUnavailableException(
        'Fixture storage is unavailable. Check TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, and applied migrations.',
      );
    }

    if (!match) {
      throw new NotFoundException(
        'Fixture was not found. Sync fixtures before requesting a prediction.',
      );
    }

    const cached = decodeCachedPrediction(
      match.predictionJson,
      match.predictionGeneratedAt,
    );
    if (cached) {
      return cached;
    }
    if (match.predictionJson || match.predictionGeneratedAt) {
      this.logger.warn(
        `Stored prediction for fixture ${footballDataId} is invalid; generating a replacement.`,
      );
    }

    if (
      !['SCHEDULED', 'TIMED'].includes(match.status) ||
      match.utcDate.getTime() <= Date.now()
    ) {
      throw new ConflictException(
        'Predictions can only be generated for upcoming fixtures.',
      );
    }

    const output = await this.generator.generate({
      competitionName: match.competitionName,
      utcDate: match.utcDate,
      homeTeamName: match.homeTeamName,
      awayTeamName: match.awayTeamName,
    });
    const generatedAt = new Date();
    const result = toResponse(
      output,
      match.homeTeamName,
      match.awayTeamName,
      generatedAt,
    );

    try {
      await this.prisma.footballMatch.update({
        where: { footballDataId },
        data: {
          predictionJson: JSON.stringify(result),
          predictionGeneratedAt: generatedAt,
        },
      });
    } catch (error) {
      this.logDatabaseFailure(error, 'prediction persistence');
      throw new ServiceUnavailableException(
        'The AI prediction was generated but could not be saved to the database.',
      );
    }

    return result;
  }

  private logDatabaseFailure(error: unknown, operation: string) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    this.logger.error(
      `Turso database ${operation} failed (${errorName}). Check TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, and applied migrations.`,
    );
  }
}
