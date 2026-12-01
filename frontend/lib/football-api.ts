import { cacheLife } from "next/cache";
import type { Match, MatchTeam } from "@/lib/match-types";

type ApiFixture = {
  footballDataId: number;
  utcDate: string;
  status: string;
  matchday: number | null;
  competitionCode: string | null;
  competitionName: string;
  homeTeamId: number;
  homeTeamName: string;
  homeTeamShort: string | null;
  homeTeamCrest?: string | null;
  awayTeamId: number;
  awayTeamName: string;
  awayTeamShort: string | null;
  awayTeamCrest?: string | null;
  homeScore: number | null;
  awayScore: number | null;
};

type ApiPrediction = {
  prediction: NonNullable<Match["prediction"]>;
  analysis: string;
  insights: string[];
  generatedAt: string;
};

type CachedResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export class FootballApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FootballApiError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isFootballApiError(error: unknown): error is FootballApiError {
  if (!isRecord(error) || typeof error.message !== "string") {
    return false;
  }

  const name = error.name;
  const constructor = error.constructor;
  const constructorName =
    typeof constructor === "function" && typeof constructor.name === "string"
      ? constructor.name
      : undefined;
  const isKnownApiFailure =
    error.message.startsWith("The live football service ") ||
    error.message === "Could not determine the current fixture date.";

  return (
    isKnownApiFailure ||
    name === "FootballApiError" ||
    name === "FootballApiErrorCache" ||
    constructorName === "FootballApiError" ||
    constructorName === "FootballApiErrorCache"
  );
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isNullableNumber(value: unknown): value is number | null {
  return (
    value === null || (typeof value === "number" && Number.isFinite(value))
  );
}

function isProbability(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 100
  );
}

function isApiPrediction(value: unknown): value is ApiPrediction {
  if (!isRecord(value) || !isRecord(value.prediction)) {
    return false;
  }
  const prediction = value.prediction;
  return (
    isProbability(prediction.homeWin) &&
    isProbability(prediction.draw) &&
    isProbability(prediction.awayWin) &&
    prediction.homeWin + prediction.draw + prediction.awayWin === 100 &&
    isProbability(prediction.confidence) &&
    typeof prediction.pick === "string" &&
    typeof prediction.score === "string" &&
    typeof value.analysis === "string" &&
    Array.isArray(value.insights) &&
    value.insights.length === 3 &&
    value.insights.every((insight) => typeof insight === "string") &&
    typeof value.generatedAt === "string" &&
    !Number.isNaN(Date.parse(value.generatedAt))
  );
}

function isApiFixture(value: unknown): value is ApiFixture {
  if (!isRecord(value)) {
    return false;
  }

  return (
    Number.isInteger(value.footballDataId) &&
    typeof value.utcDate === "string" &&
    !Number.isNaN(Date.parse(value.utcDate)) &&
    typeof value.status === "string" &&
    (value.matchday === null || Number.isInteger(value.matchday)) &&
    isNullableString(value.competitionCode) &&
    typeof value.competitionName === "string" &&
    Number.isInteger(value.homeTeamId) &&
    typeof value.homeTeamName === "string" &&
    isNullableString(value.homeTeamShort) &&
    (value.homeTeamCrest === undefined ||
      isNullableString(value.homeTeamCrest)) &&
    Number.isInteger(value.awayTeamId) &&
    typeof value.awayTeamName === "string" &&
    isNullableString(value.awayTeamShort) &&
    (value.awayTeamCrest === undefined ||
      isNullableString(value.awayTeamCrest)) &&
    isNullableNumber(value.homeScore) &&
    isNullableNumber(value.awayScore)
  );
}

function getApiBaseUrl() {
  const baseUrl =
    process.env.FOOTBALL_API_URL?.trim() || "http://localhost:4000/api";
  return baseUrl.replace(/\/+$/, "");
}

async function requestApi(url: URL): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new FootballApiError(
      "The live football service could not be reached.",
    );
  }

  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    let detail: string | undefined;
    try {
      const payload: unknown = await response.json();
      if (isRecord(payload)) {
        const message = payload.message;
        if (typeof message === "string") {
          detail = message;
        } else if (
          Array.isArray(message) &&
          message.every((item) => typeof item === "string")
        ) {
          detail = message.join(" ");
        }
      }
    } catch {
      detail = undefined;
    }

    throw new FootballApiError(
      detail
        ? `The live football service returned HTTP ${response.status}: ${detail}`
        : `The live football service returned HTTP ${response.status}.`,
    );
  }

  try {
    return await response.json();
  } catch {
    throw new FootballApiError(
      "The live football service returned invalid data.",
    );
  }
}

function getYangonDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");

  if (!year || !month || !day) {
    throw new FootballApiError("Could not determine the current fixture date.");
  }

  return `${year}-${month}-${day}`;
}

function shiftDate(date: string, days: number) {
  const shifted = new Date(`${date}T00:00:00.000Z`);
  shifted.setUTCDate(shifted.getUTCDate() + days);
  return shifted.toISOString().slice(0, 10);
}

export function getFixtureDateRange() {
  const today = getYangonDate();
  return {
    today,
    tomorrow: shiftDate(today, 1),
    dateFrom: shiftDate(today, -1),
    dateTo: shiftDate(today, 1),
  };
}

function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  return (
    words.length > 1 ? `${words[0][0]}${words[1][0]}` : words[0].slice(0, 2)
  ).toUpperCase();
}

function makeTeam(
  id: number,
  name: string,
  shortName: string | null,
  crest: string | null | undefined = null,
): MatchTeam {
  const palette = ["#2563EB", "#DC2626", "#7C3AED", "#059669", "#D97706"];
  return {
    name,
    shortName: shortName || name.slice(0, 3).toUpperCase(),
    initials: getInitials(name),
    crest: crest ?? undefined,
    color: palette[Math.abs(id) % palette.length],
    form: [],
  };
}

function getYangonDateAndTime(utcDate: string) {
  const date = new Date(utcDate);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Yangon",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");

  if (!year || !month || !day) {
    throw new FootballApiError(
      "The live football service returned an invalid kickoff date.",
    );
  }

  return {
    date: `${year}-${month}-${day}`,
    time: new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Yangon",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date),
  };
}

function mapFixture(
  fixture: ApiFixture,
  today: string,
  tomorrow: string,
): Match {
  const kickoff = getYangonDateAndTime(fixture.utcDate);

  return {
    id: String(fixture.footballDataId),
    source: "provider",
    competition: fixture.competitionName,
    competitionShort: fixture.competitionCode || "FB",
    round: fixture.matchday === null ? "" : `Matchday ${fixture.matchday}`,
    date:
      kickoff.date === today
        ? "Today"
        : kickoff.date === tomorrow
          ? "Tomorrow"
          : kickoff.date,
    kickoff: kickoff.time,
    status: fixture.status,
    score:
      fixture.homeScore !== null && fixture.awayScore !== null
        ? `${fixture.homeScore} – ${fixture.awayScore}`
        : undefined,
    home: makeTeam(
      fixture.homeTeamId,
      fixture.homeTeamName,
      fixture.homeTeamShort,
      fixture.homeTeamCrest,
    ),
    away: makeTeam(
      fixture.awayTeamId,
      fixture.awayTeamName,
      fixture.awayTeamShort,
      fixture.awayTeamCrest,
    ),
  };
}

async function getCachedFixtures(
  today: string,
  tomorrow: string,
): Promise<CachedResult<Match[]>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });

  try {
    const url = new URL(`${getApiBaseUrl()}/football/fixtures`);
    url.searchParams.set("dateFrom", shiftDate(today, -1));
    url.searchParams.set("dateTo", tomorrow);
    const payload = await requestApi(url);

    if (!Array.isArray(payload) || !payload.every(isApiFixture)) {
      return {
        ok: false,
        error: "The live football service returned an unexpected fixture list.",
      };
    }

    return {
      ok: true,
      value: payload
        .filter(
          (fixture) =>
            fixture.status.trim().toUpperCase() !== "FINISHED",
        )
        .map((fixture) => mapFixture(fixture, today, tomorrow))
        .filter(
          (fixture) => fixture.date === "Today" || fixture.date === "Tomorrow",
        ),
    };
  } catch (error) {
    if (!isFootballApiError(error)) {
      throw error;
    }
    return { ok: false, error: error.message };
  }
}

export async function getFixtures(today: string, tomorrow: string) {
  const result = await getCachedFixtures(today, tomorrow);
  if (!result.ok) {
    throw new FootballApiError(result.error);
  }
  return result.value;
}

async function getCachedFixture(
  footballDataId: string,
  today: string,
  tomorrow: string,
): Promise<CachedResult<Match | null>> {
  "use cache";
  cacheLife("minutes");

  try {
    const url = new URL(
      `${getApiBaseUrl()}/football/fixtures/${encodeURIComponent(footballDataId)}`,
    );
    const payload = await requestApi(url);
    if (payload === null) {
      return { ok: true, value: null };
    }
    if (!isApiFixture(payload)) {
      return {
        ok: false,
        error: "The live football service returned an unexpected fixture.",
      };
    }
    if (payload.status.trim().toUpperCase() === "FINISHED") {
      return { ok: true, value: null };
    }

    return { ok: true, value: mapFixture(payload, today, tomorrow) };
  } catch (error) {
    if (!isFootballApiError(error)) {
      throw error;
    }
    return { ok: false, error: error.message };
  }
}

export async function getFixture(
  footballDataId: string,
  today: string,
  tomorrow: string,
): Promise<Match | null> {
  const result = await getCachedFixture(footballDataId, today, tomorrow);
  if (!result.ok) {
    throw new FootballApiError(result.error);
  }
  return result.value;
}

export async function getFixturePrediction(
  footballDataId: string,
): Promise<ApiPrediction | null> {
  const url = new URL(
    `${getApiBaseUrl()}/football/fixtures/${encodeURIComponent(footballDataId)}/prediction`,
  );
  const payload = await requestApi(url);
  if (payload === null) {
    return null;
  }
  if (!isApiPrediction(payload)) {
    throw new FootballApiError(
      "The live football service returned an unexpected prediction.",
    );
  }

  return payload;
}
