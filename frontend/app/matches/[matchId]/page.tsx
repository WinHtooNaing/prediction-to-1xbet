import type { Metadata } from "next";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import {
  MatchDetailClient,
  MatchDetailUnavailable,
} from "@/components/matches/match-detail-client";
import {
  getFixture,
  getFixtureDateRange,
  getFixturePrediction,
  isFootballApiError,
} from "@/lib/football-api";
import type { Match } from "@/lib/match-types";

type MatchPageProps = {
  params: Promise<{ matchId: string }>;
};

export const instant = false;

export async function generateMetadata({
  params,
}: MatchPageProps): Promise<Metadata> {
  const { matchId } = await params;
  if (!/^\d+$/.test(matchId)) {
    return { title: "Match not found | Matchday AI" };
  }

  await connection();
  const { today, tomorrow } = getFixtureDateRange();
  try {
    const match = await getFixture(matchId, today, tomorrow);
    return match
      ? {
          title: `${match.home.name} vs ${match.away.name} | Matchday AI`,
          description: `Fixture details for ${match.home.name} vs ${match.away.name}.`,
        }
      : { title: "Match not found | Matchday AI" };
  } catch (error) {
    if (isFootballApiError(error)) {
      return { title: "Match details unavailable | Matchday AI" };
    }
    throw error;
  }
}

export default async function MatchPage({ params }: MatchPageProps) {
  const { matchId } = await params;
  if (!/^\d+$/.test(matchId)) {
    notFound();
  }

  await connection();
  const { today, tomorrow } = getFixtureDateRange();
  let match: Match | null = null;
  let unavailable = false;

  try {
    match = await getFixture(matchId, today, tomorrow);
  } catch (error) {
    if (isFootballApiError(error)) {
      unavailable = true;
    } else {
      throw error;
    }
  }

  if (unavailable) {
    return <MatchDetailUnavailable />;
  }
  if (!match) {
    notFound();
  }

  let predictionError: string | undefined;
  try {
    const prediction = await getFixturePrediction(matchId);
    if (prediction) {
      match = {
        ...match,
        prediction: prediction.prediction,
        predictionGeneratedAt: prediction.generatedAt,
        analysis: prediction.analysis,
        insights: prediction.insights,
      };
    }
  } catch (error) {
    if (isFootballApiError(error)) {
      predictionError = error.message;
    } else {
      throw error;
    }
  }

  return <MatchDetailClient match={match} predictionError={predictionError} />;
}
