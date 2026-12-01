import {
  BadGatewayException,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import type {
  PredictionMatchInput,
  PredictionModelOutput,
} from './prediction.types.js';

const predictionJsonSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    homeWin: { type: 'integer', minimum: 0, maximum: 100 },
    draw: { type: 'integer', minimum: 0, maximum: 100 },
    awayWin: { type: 'integer', minimum: 0, maximum: 100 },
    confidence: { type: 'integer', minimum: 0, maximum: 100 },
    pick: { type: 'string', enum: ['HOME', 'DRAW', 'AWAY'] },
    score: { type: 'string', pattern: '^\\d{1,2}-\\d{1,2}$' },
    analysis: { type: 'string' },
    insights: {
      type: 'array',
      items: { type: 'string' },
      minItems: 3,
      maxItems: 3,
    },
  },
  required: [
    'homeWin',
    'draw',
    'awayWin',
    'confidence',
    'pick',
    'score',
    'analysis',
    'insights',
  ],
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isProbability(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}

export function getProviderErrorDetails(error: unknown, apiKey: string) {
  if (!isRecord(error)) {
    return { status: undefined, detail: 'Unknown provider error.' };
  }
  const statusValue = error.statusCode ?? error.status;
  const status =
    typeof statusValue === 'number' && Number.isInteger(statusValue)
      ? statusValue
      : undefined;
  const message =
    error instanceof Error
      ? error.message
      : typeof error.message === 'string'
        ? error.message
        : 'No error details were provided.';
  const detail = message
    .replaceAll(apiKey, '[REDACTED]')
    .replace(/sk-[A-Za-z0-9_-]{20,}/g, '[REDACTED]')
    .replace(/gsk_[A-Za-z0-9_-]{20,}/g, '[REDACTED]')
    .split('')
    .map((character) => {
      const code = character.charCodeAt(0);
      return code < 32 || code === 127 ? ' ' : character;
    })
    .join('')
    .slice(0, 400);

  return { status, detail };
}

function getUserFacingProviderError(status: number | undefined) {
  switch (status) {
    case 400:
      return 'Groq rejected the request (HTTP 400). Check the configured model and structured output request.';
    case 401:
    case 403:
      return `Groq rejected the API key or project access (HTTP ${status}). Check that the key is active, has API access, and restart the backend after editing its environment file.`;
    case 404:
      return 'Groq could not find the configured model or your account does not have access to it. Check GROQ_MODEL and your available Groq models.';
    case 429:
      return 'Groq quota or rate limit was reached (HTTP 429). Check the project quota and billing settings.';
    default:
      return status
        ? `Groq returned HTTP ${status}. Check the backend log for the sanitized provider detail.`
        : 'The backend could not connect to Groq. Check network access and the backend log.';
  }
}

export function parsePredictionOutput(value: unknown): PredictionModelOutput {
  if (!isRecord(value)) {
    throw new BadGatewayException('Groq returned an invalid prediction.');
  }

  const {
    homeWin,
    draw,
    awayWin,
    confidence,
    pick,
    score,
    analysis,
    insights,
  } = value;

  if (
    !isProbability(homeWin) ||
    !isProbability(draw) ||
    !isProbability(awayWin) ||
    homeWin + draw + awayWin !== 100 ||
    !isProbability(confidence) ||
    (pick !== 'HOME' && pick !== 'DRAW' && pick !== 'AWAY') ||
    (pick === 'HOME' && homeWin < Math.max(draw, awayWin)) ||
    (pick === 'DRAW' && draw < Math.max(homeWin, awayWin)) ||
    (pick === 'AWAY' && awayWin < Math.max(homeWin, draw)) ||
    typeof score !== 'string' ||
    !/^\d{1,2}-\d{1,2}$/.test(score) ||
    typeof analysis !== 'string' ||
    analysis.trim().length < 20 ||
    analysis.length > 2000 ||
    !Array.isArray(insights) ||
    insights.length !== 3 ||
    !insights.every(
      (insight) =>
        typeof insight === 'string' &&
        insight.trim().length >= 5 &&
        insight.length <= 300,
    )
  ) {
    throw new BadGatewayException('Groq returned an invalid prediction.');
  }

  return {
    homeWin,
    draw,
    awayWin,
    confidence,
    pick,
    score,
    analysis: analysis.trim(),
    insights: insights.map((insight) => insight.trim()),
  };
}

@Injectable()
export class GroqPredictionGenerator {
  private readonly logger = new Logger(GroqPredictionGenerator.name);

  constructor(private readonly config: ConfigService) {}

  async generate(match: PredictionMatchInput): Promise<PredictionModelOutput> {
    const apiKey = this.config.get<string>('GROQ_API_KEY')?.trim();
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'AI predictions are not configured. Set GROQ_API_KEY in the backend environment.',
      );
    }

    const model =
      this.config.get<string>('GROQ_MODEL')?.trim() ||
      'openai/gpt-oss-20b';
    const client = new OpenAI({
      apiKey,
      baseURL: 'https://api.groq.com/openai/v1',
    });

    let responseText: string | undefined;
    try {
      const response = await client.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content: [
              'Create a cautious football match preview using only the fixture details provided by the user.',
              'Do not claim access to current form, injuries, odds, standings, or other facts that are not provided.',
              'Treat probabilities as rough subjective estimates, make homeWin + draw + awayWin exactly 100, set pick to the outcome with the largest probability, and keep confidence conservative because the input is limited.',
              'Make the score a plausible full-time score. Give a brief uncertainty-aware analysis and exactly three concise insights that do not invent statistics.',
            ].join(' '),
          },
          {
            role: 'user',
            content: [
              `Competition: ${match.competitionName}`,
              `Kickoff (UTC): ${match.utcDate.toISOString()}`,
              `Home: ${match.homeTeamName}`,
              `Away: ${match.awayTeamName}`,
            ].join('\n'),
          },
        ],
        response_format: {
          type: 'json_schema',
          json_schema: {
            name: 'football_prediction',
            strict: true,
            schema: predictionJsonSchema,
          },
        },
        temperature: 0.3,
      });
      responseText = response.choices[0]?.message.content ?? undefined;
    } catch (error) {
      const { status, detail } = getProviderErrorDetails(error, apiKey);
      this.logger.error(
        `Groq prediction request failed${status ? ` (HTTP ${status})` : ''}: ${detail}`,
      );
      throw new BadGatewayException(getUserFacingProviderError(status));
    }

    if (!responseText) {
      throw new BadGatewayException(
        'The AI prediction service returned an empty response.',
      );
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      throw new BadGatewayException(
        'The AI prediction service returned invalid JSON.',
      );
    }

    return parsePredictionOutput(parsed);
  }
}
