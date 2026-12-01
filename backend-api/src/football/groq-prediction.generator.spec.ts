import {
  BadGatewayException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import {
  GroqPredictionGenerator,
  getProviderErrorDetails,
  parsePredictionOutput,
} from './groq-prediction.generator.js';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('GroqPredictionGenerator', () => {
  it('accepts a complete prediction with valid probability totals', () => {
    expect(
      parsePredictionOutput({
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
    ).toMatchObject({
      homeWin: 50,
      draw: 30,
      awayWin: 20,
      pick: 'HOME',
    });
  });

  it('rejects invalid structured model output', () => {
    expect(() =>
      parsePredictionOutput({
        homeWin: 70,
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
    ).toThrow(BadGatewayException);
  });

  it('redacts an API key from provider error details', () => {
    const details = getProviderErrorDetails(
      Object.assign(
        new Error('Invalid key sk-proj-123456789012345678901234567890'),
        {
          statusCode: 403,
        },
      ),
      'sk-proj-123456789012345678901234567890',
    );

    expect(details).toEqual({
      status: 403,
      detail: 'Invalid key [REDACTED]',
    });
    expect(details.detail).not.toContain('sk-');
  });

  it('requires a backend Groq API key', async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroqPredictionGenerator,
        {
          provide: ConfigService,
          useValue: { get: vi.fn(() => undefined) },
        },
      ],
    }).compile();
    const generator = module.get(GroqPredictionGenerator);

    await expect(
      generator.generate({
        competitionName: 'Premier League',
        utcDate: new Date(Date.now() + 60_000),
        homeTeamName: 'Arsenal',
        awayTeamName: 'Chelsea',
      }),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
  });

  it('sends a structured prediction request to Groq', async () => {
    const fetchMock = vi.fn(async (..._args: Parameters<typeof fetch>) => {
      return new Response(
        JSON.stringify({
          id: 'chatcmpl-test',
          object: 'chat.completion',
          created: 1,
          model: 'openai/gpt-oss-20b',
          choices: [
            {
              index: 0,
              finish_reason: 'stop',
              message: {
                role: 'assistant',
                content: JSON.stringify({
                  homeWin: 50,
                  draw: 30,
                  awayWin: 20,
                  confidence: 60,
                  pick: 'HOME',
                  score: '2-1',
                  analysis:
                    'A cautious preview using only the supplied fixture details.',
                  insights: [
                    'Arsenal are the home side.',
                    'Chelsea are the away side.',
                    'The match is in the Premier League.',
                  ],
                }),
              },
            },
          ],
        }),
        { headers: { 'content-type': 'application/json' } },
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GroqPredictionGenerator,
        {
          provide: ConfigService,
          useValue: {
            get: vi.fn((key: string) =>
              key === 'GROQ_API_KEY' ? 'gsk_test-key' : undefined,
            ),
          },
        },
      ],
    }).compile();
    const generator = module.get(GroqPredictionGenerator);

    await expect(
      generator.generate({
        competitionName: 'Premier League',
        utcDate: new Date('2026-12-02T18:00:00Z'),
        homeTeamName: 'Arsenal',
        awayTeamName: 'Chelsea',
      }),
    ).resolves.toMatchObject({
      homeWin: 50,
      draw: 30,
      awayWin: 20,
      pick: 'HOME',
    });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      'https://api.groq.com/openai/v1/chat/completions',
    );
    expect(
      new Headers(fetchMock.mock.calls[0]?.[1]?.headers).get('authorization'),
    ).toBe('Bearer gsk_test-key');
    const requestBody = fetchMock.mock.calls[0]?.[1]?.body;
    expect(typeof requestBody).toBe('string');
    if (typeof requestBody !== 'string') {
      throw new Error('Expected the Groq request body to be JSON.');
    }
    expect(JSON.parse(requestBody).model).toBe('openai/gpt-oss-20b');
  });
});
