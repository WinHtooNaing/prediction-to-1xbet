export type FootballDataMatch = {
  id: number;
  utcDate: string;
  status: string;
  matchday: number | null;
  lastUpdated: string | null;
  competition: {
    id: number;
    code: string | null;
    name: string;
  };
  homeTeam: {
    id: number;
    name: string;
    shortName: string | null;
    crest: string | null;
  };
  awayTeam: {
    id: number;
    name: string;
    shortName: string | null;
    crest: string | null;
  };
  score?: {
    fullTime?: {
      home: number | null;
      away: number | null;
    };
  };
};

export type FootballDataMatchesResponse = {
  matches: FootballDataMatch[];
};
