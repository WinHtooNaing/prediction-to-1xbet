"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CircleDot,
  MapPin,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { TeamBadge } from "@/components/matches/team-badge";
import { localizeMatch, useLocale, type Locale } from "@/lib/locale-provider";
import type { Match } from "@/lib/match-types";

function dateLabel(
  date: Match["date"],
  locale: Locale,
  t: ReturnType<typeof useLocale>["t"],
) {
  if (date === "Today") {
    return t("today");
  }
  if (date === "Tomorrow") {
    return t("tomorrow");
  }
  return new Intl.DateTimeFormat(locale === "my" ? "my-MM" : "en-US", {
    timeZone: "Asia/Yangon",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T12:00:00.000Z`));
}

export function MatchDetailUnavailable() {
  const { t } = useLocale();

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-screen-xl px-4 py-12 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg pr-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {t("allFixturesLink")}
        </Link>
        <p
          role="status"
          className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground"
        >
          {t("matchDetailsUnavailable")}
        </p>
      </div>
    </main>
  );
}

function FormGuide({ match }: { match: Match }) {
  const { locale } = useLocale();
  const resultLabels =
    locale === "my" ? { W: "န", D: "သ", L: "ရှ" } : { W: "W", D: "D", L: "L" };

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
      {[match.home, match.away].map((team) => (
        <div
          key={team.shortName}
          className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border/80 bg-background/50 px-3 py-3 sm:gap-3 sm:px-4"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <TeamBadge team={team} size="sm" />
            <span className="truncate text-sm font-medium sm:hidden">
              {team.shortName}
            </span>
            <span className="hidden truncate text-sm font-medium sm:inline">
              {team.name}
            </span>
          </div>
          <div className="flex shrink-0 gap-1">
            {team.form.map((result, index) => (
              <span
                key={`${result}-${index}`}
                className={`grid size-6 place-items-center rounded-md text-[10px] font-bold ${
                  result === "W"
                    ? "bg-primary/15 text-primary"
                    : result === "D"
                      ? "bg-amber-400/10 text-amber-700 dark:text-amber-300"
                      : "bg-rose-400/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {resultLabels[result]}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function PredictionBars({
  match,
  prediction,
}: {
  match: Match;
  prediction: NonNullable<Match["prediction"]>;
}) {
  const { t } = useLocale();
  const outcomes = [
    {
      label: t("homeWin"),
      ariaLabel: t("homeWinProbability"),
      value: prediction.homeWin,
      team: match.home.name,
    },
    {
      label: t("draw"),
      ariaLabel: t("drawProbability"),
      value: prediction.draw,
      team: t("draw"),
    },
    {
      label: t("awayWin"),
      ariaLabel: t("awayWinProbability"),
      value: prediction.awayWin,
      team: match.away.name,
    },
  ];
  const mostLikelyOutcome = Math.max(
    ...outcomes.map((outcome) => outcome.value),
  );

  return (
    <div className="space-y-5">
      {outcomes.map((outcome) => (
        <div key={outcome.label}>
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-medium text-muted-foreground">
              {outcome.label}
            </span>
            <span className="font-semibold tabular-nums text-foreground">
              {outcome.value}%
            </span>
          </div>
          <div
            className="h-2 overflow-hidden rounded-full bg-secondary"
            role="progressbar"
            aria-label={outcome.ariaLabel}
            aria-valuenow={outcome.value}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className={`h-full rounded-full ${
                outcome.value === mostLikelyOutcome
                  ? "bg-primary"
                  : "bg-muted-foreground"
              }`}
              style={{ width: `${outcome.value}%` }}
            />
          </div>
        </div>
      ))}
      <p className="border-t border-border pt-4 text-[11px] leading-5 text-muted-foreground">
        {t("probabilityExplanation")}
      </p>
    </div>
  );
}

function StatComparison({
  match,
  stats,
}: {
  match: Match;
  stats: NonNullable<Match["stats"]>;
}) {
  return (
    <div className="space-y-5">
      {stats.map((stat) => {
        const total = stat.home + stat.away;
        const homeShare = (stat.home / total) * 100;

        return (
          <div key={stat.label}>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-semibold tabular-nums text-foreground">
                {stat.home}
              </span>
              <span className="text-muted-foreground">{stat.label}</span>
              <span className="font-semibold tabular-nums text-foreground">
                {stat.away}
              </span>
            </div>
            <div className="flex h-1.5 overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-l-full bg-primary"
                style={{ width: `${homeShare}%` }}
              />
              <div
                className="h-full rounded-r-full bg-muted-foreground/60"
                style={{ width: `${100 - homeShare}%` }}
              />
            </div>
          </div>
        );
      })}
      <div className="flex justify-between pt-1 text-[10px] text-muted-foreground">
        <span>{match.home.shortName}</span>
        <span>{match.away.shortName}</span>
      </div>
    </div>
  );
}

function GoalMarkets({ match }: { match: Match }) {
  const { t } = useLocale();
  const score = match.prediction?.score.match(/^(\d{1,2})\s*[–-]\s*(\d{1,2})$/);
  if (!score) {
    return null;
  }

  const homeGoals = Number(score[1]);
  const awayGoals = Number(score[2]);
  const totalGoals = homeGoals + awayGoals;
  const bothTeamsScore = homeGoals > 0 && awayGoals > 0;
  const teamScoringPicks = [
    { team: match.home, goals: homeGoals },
    { team: match.away, goals: awayGoals },
  ];

  return (
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t("goalMarkets")}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            {t("marketsFromScore")}
          </p>
        </div>
        <Target size={18} className="text-primary" aria-hidden="true" />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border/80 bg-background/50 p-4 sm:col-span-2">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-medium">{t("totalGoals")}</h3>
            <span className="text-xs tabular-nums text-muted-foreground">
              {t("projectedGoals", { count: totalGoals })}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {[1.5, 2.5, 3.5].map((line) => {
              const pick = totalGoals > line ? t("over") : t("under");
              return (
                <div
                  key={line}
                  className="rounded-lg border border-primary/20 bg-primary/5 px-2 py-3 text-center"
                >
                  <p className="text-xs font-semibold text-primary">
                    {pick} {line}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    {t("goalLine")}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-border/80 bg-background/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <CircleDot size={15} className="text-primary" aria-hidden="true" />
            <h3 className="text-sm font-medium">{t("bothTeamsToScore")}</h3>
          </div>
          <p className="text-lg font-semibold text-primary">
            {bothTeamsScore ? t("yes") : t("no")}
          </p>
        </div>

        <div className="rounded-xl border border-border/80 bg-background/50 p-4">
          <div className="mb-3 flex items-center gap-2">
            <UsersRound size={15} className="text-primary" aria-hidden="true" />
            <h3 className="text-sm font-medium">{t("teamsToScore")}</h3>
          </div>
          <div className="space-y-2">
            {teamScoringPicks.map(({ team, goals }) => (
              <div
                key={team.shortName}
                className="flex items-center justify-between gap-3 text-xs"
              >
                <span className="truncate text-muted-foreground">
                  {team.shortName}
                </span>
                <span className="shrink-0 font-semibold text-foreground">
                  {goals > 0 ? t("yes") : t("no")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <p className="mt-4 border-t border-border pt-3 text-[10px] leading-5 text-muted-foreground">
        {t("marketsDisclaimer")}
      </p>
    </section>
  );
}

export function MatchDetailClient({
  match: sourceMatch,
  predictionError,
}: {
  match: Match;
  predictionError?: string;
}) {
  const { locale, t } = useLocale();
  const match = localizeMatch(sourceMatch, locale);

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-screen-xl px-4 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-10">
        <Link
          href="/"
          className="mb-6 inline-flex min-h-10 items-center gap-2 rounded-lg pr-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft size={15} aria-hidden="true" />
          {t("allFixturesLink")}
        </Link>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:gap-6">
          <div className="min-w-0 space-y-5">
            <section className="relative overflow-hidden rounded-2xl border border-border bg-card">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-primary/[0.07] to-transparent"
              />
              <div className="relative px-4 pb-6 pt-5 sm:px-7 sm:pb-8 sm:pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    <span className="grid size-5 place-items-center rounded-md bg-secondary text-[8px] font-bold text-muted-foreground">
                      {match.competitionShort}
                    </span>
                    {match.competition}
                    {match.round && (
                      <span className="text-muted-foreground">
                        · {match.round}
                      </span>
                    )}
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1.5 text-[10px] font-semibold tracking-wide text-primary">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {match.status ?? t("upcoming")}
                  </span>
                </div>

                <div className="mx-auto my-9 grid max-w-2xl grid-cols-[1fr_auto_1fr] items-center gap-2 sm:my-11 sm:gap-8">
                  <div className="flex min-w-0 flex-col items-center gap-3 text-center">
                    <TeamBadge team={match.home} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold sm:text-xl">
                        {match.home.name}
                      </p>
                      <p className="mt-1 text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                        {t("home")}
                      </p>
                    </div>
                  </div>
                  <div className="min-w-20 text-center sm:min-w-28">
                    <p className="font-mono text-2xl font-semibold tracking-wider sm:text-3xl">
                      {match.score ?? "VS"}
                    </p>
                    <p className="mt-2 text-sm font-medium text-primary">
                      {match.kickoff}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {dateLabel(match.date, locale, t)}
                    </p>
                  </div>
                  <div className="flex min-w-0 flex-col items-center gap-3 text-center">
                    <TeamBadge team={match.away} size="lg" />
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold sm:text-xl">
                        {match.away.name}
                      </p>
                      <p className="mt-1 text-[10px] font-medium tracking-[0.12em] text-muted-foreground">
                        {t("away")}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  {match.venue && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin size={13} aria-hidden="true" />
                      {match.venue}
                    </span>
                  )}
                  {match.prediction ? (
                    <span className="inline-flex items-center gap-1.5">
                      <Target size={13} aria-hidden="true" />
                      {t("predictedScore")}{" "}
                      <strong className="font-semibold text-foreground">
                        {match.prediction.score}
                      </strong>
                    </span>
                  ) : match.score ? (
                    <span className="inline-flex items-center gap-1.5">
                      {t("liveData")}
                      <strong className="font-semibold text-foreground">
                        {match.score}
                      </strong>
                    </span>
                  ) : null}
                </div>
              </div>
            </section>

            {match.prediction ? (
              <section className="rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 to-card p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                      <Sparkles size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-primary">
                        {t("aiMatchVerdict")}
                      </p>
                      <h1 className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">
                        {match.prediction.pick}
                      </h1>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {t("mostLikelyScore")}{" "}
                        <span className="font-semibold text-foreground">
                          {match.prediction.score}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="min-w-24 rounded-xl border border-border bg-background/70 px-3 py-2 text-center">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                      {t("confidence")}
                    </p>
                    <p className="mt-0.5 text-xl font-bold tabular-nums text-primary">
                      {match.prediction.confidence}%
                    </p>
                  </div>
                </div>
              </section>
            ) : (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <h1 className="text-base font-semibold">
                  {t("predictionUnavailable")}
                </h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {predictionError ?? t("predictionUnavailableDetail")}
                </p>
              </section>
            )}

            {match.source !== "provider" && (
              <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-semibold">
                      {t("recentForm")}
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("lastFiveCompetitions")}
                    </p>
                  </div>
                  <TrendingUp
                    size={17}
                    className="text-primary"
                    aria-hidden="true"
                  />
                </div>
                <FormGuide match={match} />
                <div className="mt-3 flex gap-1 px-1 text-[9px] text-muted-foreground">
                  <span>
                    {locale === "my" ? "န" : "W"} {t("win")}
                  </span>
                  <span>·</span>
                  <span>
                    {locale === "my" ? "သ" : "D"} {t("draw")}
                  </span>
                  <span>·</span>
                  <span>
                    {locale === "my" ? "ရှ" : "L"} {t("loss")}
                  </span>
                </div>
              </section>
            )}

            {match.prediction && <GoalMarkets match={match} />}
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            {match.prediction ? (
              <>
                <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h2 className="text-sm font-semibold">
                        {t("winProbability")}
                      </h2>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {t("aiEstimated")}
                      </p>
                    </div>
                    <span className="grid size-8 place-items-center rounded-lg bg-primary/10 text-primary">
                      <Target size={16} aria-hidden="true" />
                    </span>
                  </div>
                  <PredictionBars match={match} prediction={match.prediction} />
                </section>
                {match.stats && (
                  <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
                    <div className="mb-5 flex items-center justify-between">
                      <div>
                        <h2 className="text-sm font-semibold">
                          {t("estimatedStats")}
                        </h2>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {t("modelComparison")}
                        </p>
                      </div>
                      <ArrowUpRight
                        size={16}
                        className="text-muted-foreground"
                        aria-hidden="true"
                      />
                    </div>
                    <StatComparison match={match} stats={match.stats} />
                  </section>
                )}
              </>
            ) : (
              <section className="rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground">
                {predictionError ?? t("predictionUnavailableDetail")}
              </section>
            )}

            <div className="rounded-xl border border-border/70 bg-card/60 p-4 text-[10px] leading-5 text-muted-foreground">
              {match.source === "provider"
                ? t("liveDetailDisclaimer")
                : t("mockDetailDisclaimer")}
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
