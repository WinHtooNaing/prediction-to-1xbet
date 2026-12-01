export type MatchPrediction = {
  homeWin: number;
  draw: number;
  awayWin: number;
  confidence: number;
  pick: string;
  score: string;
};

export type GeneratedMatchPrediction = {
  prediction: MatchPrediction;
  analysis: string;
  insights: string[];
  generatedAt: string;
};

export type PredictionMatchInput = {
  competitionName: string;
  utcDate: Date;
  homeTeamName: string;
  awayTeamName: string;
};

export type PredictionModelOutput = Omit<MatchPrediction, 'pick'> & {
  pick: 'HOME' | 'DRAW' | 'AWAY';
  analysis: string;
  insights: string[];
};
