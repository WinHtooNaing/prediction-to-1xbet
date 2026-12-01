export type MatchTeam = {
  name: string;
  shortName: string;
  initials: string;
  crest?: string;
  color: string;
  textColor?: string;
  form: ("W" | "D" | "L")[];
};

export type Match = {
  id: string;
  source?: "provider";
  competition: string;
  competitionShort: string;
  round: string;
  date: string;
  kickoff: string;
  venue?: string;
  status?: string;
  score?: string;
  home: MatchTeam;
  away: MatchTeam;
  prediction?: {
    homeWin: number;
    draw: number;
    awayWin: number;
    confidence: number;
    pick: string;
    score: string;
  };
  predictionGeneratedAt?: string;
  analysis?: string;
  stats?: {
    label: string;
    home: number;
    away: number;
  }[];
  insights?: string[];
};
