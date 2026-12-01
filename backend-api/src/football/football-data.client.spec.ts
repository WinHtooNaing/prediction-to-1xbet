import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpException, ServiceUnavailableException } from '@nestjs/common';
import { FootballDataClient } from './football-data.client.js';

describe('FootballDataClient', () => {
  let client: FootballDataClient;
  let getConfig: ReturnType<typeof vi.fn>;
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    getConfig = vi.fn((key: string) =>
      key === 'FOOTBALL_API_TOKEN' ? 'test-token' : undefined,
    );
    fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FootballDataClient,
        {
          provide: ConfigService,
          useValue: { get: getConfig },
        },
      ],
    }).compile();

    client = module.get(FootballDataClient);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('sends date and competition filters with the provider token', async () => {
    const matches = [
      {
        id: 101,
        utcDate: '2026-11-30T20:00:00Z',
        status: 'SCHEDULED',
        matchday: 14,
        lastUpdated: null,
        competition: { id: 2021, code: 'PL', name: 'Premier League' },
        homeTeam: { id: 1, name: 'Arsenal' },
        awayTeam: { id: 2, name: 'Chelsea' },
      },
    ];
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ matches }), { status: 200 }),
    );

    await expect(
      client.getMatches({
        dateFrom: '2026-11-30',
        dateTo: '2026-12-01',
        competition: 'PL',
      }),
    ).resolves.toEqual(matches);

    const [url, options] = fetchMock.mock.calls[0] as [URL, RequestInit];
    expect(url.searchParams.get('dateFrom')).toBe('2026-11-30');
    expect(url.searchParams.get('dateTo')).toBe('2026-12-01');
    expect(url.searchParams.get('competitions')).toBe('PL');
    expect(options.headers).toEqual({
      Accept: 'application/json',
      'X-Auth-Token': 'test-token',
    });
  });

  it('fails explicitly when the API token is missing', async () => {
    getConfig.mockReturnValue(undefined);

    await expect(client.getMatches({})).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('surfaces provider rate limits', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 429 }));

    await expect(client.getMatches({})).rejects.toMatchObject({
      status: 429,
    } satisfies Partial<HttpException>);
  });
});
