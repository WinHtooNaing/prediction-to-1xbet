import {
  BadGatewayException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type {
  FootballDataMatch,
  FootballDataMatchesResponse,
} from './football-data.types.js';

export type FootballMatchFilters = {
  dateFrom?: string;
  dateTo?: string;
  competition?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isIdAndName(value: unknown): value is { id: number; name: string } {
  return (
    isRecord(value) &&
    Number.isInteger(value.id) &&
    typeof value.name === 'string'
  );
}

function isFootballDataMatch(value: unknown): value is FootballDataMatch {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Number.isInteger(value.id) &&
    typeof value.utcDate === 'string' &&
    !Number.isNaN(Date.parse(value.utcDate)) &&
    typeof value.status === 'string' &&
    isIdAndName(value.competition) &&
    isIdAndName(value.homeTeam) &&
    isIdAndName(value.awayTeam)
  );
}

@Injectable()
export class FootballDataClient {
  private readonly baseUrl = 'https://api.football-data.org/v4';

  constructor(private readonly config: ConfigService) {}

  async getMatches(
    filters: FootballMatchFilters,
  ): Promise<FootballDataMatch[]> {
    const token = this.config.get<string>('FOOTBALL_API_TOKEN')?.trim();
    if (!token) {
      throw new ServiceUnavailableException(
        'FOOTBALL_API_TOKEN is not configured.',
      );
    }

    const url = new URL(`${this.baseUrl}/matches`);
    if (filters.dateFrom) {
      url.searchParams.set('dateFrom', filters.dateFrom);
    }
    if (filters.dateTo) {
      url.searchParams.set('dateTo', filters.dateTo);
    }
    if (filters.competition) {
      url.searchParams.set('competitions', filters.competition);
    }

    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: 'application/json',
          'X-Auth-Token': token,
        },
        signal: AbortSignal.timeout(10_000),
      });
    } catch {
      throw new BadGatewayException(
        'Could not reach the football data provider.',
      );
    }

    if (response.status === 429) {
      throw new HttpException(
        'The football data provider rate limit was reached.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    if (!response.ok) {
      throw new BadGatewayException(
        `The football data provider returned HTTP ${response.status}.`,
      );
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch {
      throw new BadGatewayException(
        'The football data provider returned invalid JSON.',
      );
    }

    if (
      !isRecord(payload) ||
      !Array.isArray(payload.matches) ||
      !payload.matches.every(isFootballDataMatch)
    ) {
      throw new BadGatewayException(
        'The football data provider returned an unexpected response.',
      );
    }

    return (payload as FootballDataMatchesResponse).matches;
  }
}
