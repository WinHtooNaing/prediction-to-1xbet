"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  Clock3,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { TeamBadge } from "@/components/matches/team-badge";
import type { Match } from "@/lib/match-types";
import { localizeMatch, useLocale, type Locale } from "@/lib/locale-provider";

type FixtureFilter = "All fixtures" | "Today" | "Tomorrow";
const eveningStartMinutes = 18 * 60;
const morningEndMinutes = 6 * 60;

function isInTodayWindow(match: Match) {
  const [hours, minutes] = match.kickoff.split(":").map(Number);
  const kickoffMinutes = hours * 60 + minutes;

  return (
    (match.date === "Today" && kickoffMinutes >= eveningStartMinutes) ||
    (match.date === "Tomorrow" && kickoffMinutes <= morningEndMinutes)
  );
}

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
  return locale === "my" ? "ပွဲစဉ်" : date;
}

function ConfidenceBar({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${value}%` }}
        />
      </div>
      <span className="min-w-8 text-right text-xs font-semibold tabular-nums text-primary">
        {value}%
      </span>
    </div>
  );
}

function FixtureCard({ match, index }: { match: Match; index: number }) {
  const { t } = useLocale();

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.045 }}
      className="group rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/30 sm:p-5"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid size-7 shrink-0 place-items-center rounded-lg border border-border bg-secondary text-[9px] font-bold tracking-wide text-muted-foreground">
            {match.competitionShort}
          </span>
          <span className="truncate text-xs font-medium text-muted-foreground">
            {match.competition}
          </span>
          {match.round && (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              · {match.round}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
          <Clock3 size={13} aria-hidden="true" />
          {match.kickoff}
        </span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <TeamBadge team={match.home} size="sm" />
          <span className="truncate text-sm font-semibold text-foreground sm:text-base">
            {match.home.name}
          </span>
        </div>
        <span className="rounded-md border border-border/70 bg-background px-2.5 py-1 text-[11px] font-medium tracking-wide text-muted-foreground">
          VS
        </span>
        <div className="flex min-w-0 items-center justify-end gap-2.5 sm:gap-3">
          <span className="truncate text-right text-sm font-semibold text-foreground sm:text-base">
            {match.away.name}
          </span>
          <TeamBadge team={match.away} size="sm" />
        </div>
      </div>

      <div className="mt-5 flex items-end justify-between gap-4 border-t border-border/70 pt-4">
        {match.prediction ? (
          <>
            <div className="min-w-0">
              <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <Sparkles
                  size={12}
                  className="text-primary"
                  aria-hidden="true"
                />
                {t("aiPrediction")}
              </div>
              <p className="truncate text-sm font-medium text-foreground">
                {match.prediction.pick}
                <span className="ml-2 text-muted-foreground">
                  {match.prediction.score}
                </span>
              </p>
            </div>
            <div className="w-24 shrink-0 sm:w-28">
              <p className="mb-1.5 text-right text-[10px] font-medium text-muted-foreground">
                {t("confidence")}
              </p>
              <ConfidenceBar value={match.prediction.confidence} />
            </div>
          </>
        ) : (
          <div className="min-w-0">
            <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              <Sparkles size={12} className="text-primary" aria-hidden="true" />
              {t("liveData")}
            </div>
            <p className="truncate text-sm font-medium text-foreground">
              {match.score ?? match.status ?? t("predictionUnavailable")}
            </p>
          </div>
        )}
      </div>

      <Link
        href={`/matches/${match.id}`}
        aria-label={t(
          match.prediction ? "viewPredictionFor" : "viewFixtureFor",
          {
            home: match.home.name,
            away: match.away.name,
          },
        )}
        className="mt-4 flex min-h-10 items-center justify-between rounded-lg bg-secondary/60 px-3 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span>{t("viewMatchAnalysis")}</span>
        <ArrowRight
          size={14}
          className="transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </Link>
    </motion.article>
  );
}

function FormDots({ form }: { form: Match["home"]["form"] }) {
  const { locale } = useLocale();
  const resultLabels =
    locale === "my" ? { W: "န", D: "သ", L: "ရှ" } : { W: "W", D: "D", L: "L" };

  return (
    <div className="flex gap-1.5">
      {form.map((result, index) => (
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
  );
}

export function FixtureLoading() {
  const { t } = useLocale();

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-screen-2xl px-4 py-12 text-sm text-muted-foreground sm:px-6 lg:px-10">
        <p role="status">{t("loadingFixtures")}</p>
      </div>
    </main>
  );
}

function SpotlightMatch({ match }: { match: Match }) {
  const { locale, t } = useLocale();

  return (
    <section className="relative overflow-hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card p-5 sm:p-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 size-72 rounded-full bg-primary/10 blur-3xl"
      />
      <div className="relative flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
          <Sparkles size={12} aria-hidden="true" />
          {t("matchToWatch")}
        </span>
        <span className="text-xs text-muted-foreground">
          {match.competition} · {match.kickoff}
        </span>
      </div>
      <div className="relative my-6 grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:my-7">
        <div className="flex min-w-0 flex-col items-center gap-2.5 text-center">
          <TeamBadge team={match.home} size="lg" />
          <p className="max-w-full truncate text-sm font-semibold sm:text-base">
            {match.home.name}
          </p>
        </div>
        <div className="text-center">
          <p className="font-mono text-lg font-semibold tracking-widest text-muted-foreground">
            VS
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {dateLabel(match.date, locale, t)}
          </p>
        </div>
        <div className="flex min-w-0 flex-col items-center gap-2.5 text-center">
          <TeamBadge team={match.away} size="lg" />
          <p className="max-w-full truncate text-sm font-semibold sm:text-base">
            {match.away.name}
          </p>
        </div>
      </div>
      <div className="relative flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-4 py-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground">
            {match.prediction ? t("aiPick") : t("liveData")}
          </p>
          <p className="mt-1 text-sm font-semibold text-foreground">
            {match.prediction
              ? `${match.prediction.pick} · ${match.prediction.score}`
              : (match.score ?? t("predictionUnavailable"))}
          </p>
        </div>
        <Link
          href={`/matches/${match.id}`}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {t("fullAnalysis")}
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function FixtureBrowser({
  matches,
  isLiveData = false,
  apiUnavailable = false,
  apiErrorMessage,
}: {
  matches: Match[];
  isLiveData?: boolean;
  apiUnavailable?: boolean;
  apiErrorMessage?: string;
}) {
  const { locale, t } = useLocale();
  const availableMatches = matches.filter(
    (match) => match.status?.trim().toUpperCase() !== "FINISHED",
  );
  const [activeFilter, setActiveFilter] =
    useState<FixtureFilter>("All fixtures");
  const [activeLeague, setActiveLeague] = useState("All leagues");
  const currentDate = new Intl.DateTimeFormat(
    locale === "my" ? "my-MM" : "en-US",
    {
      timeZone: "Asia/Yangon",
      weekday: "long",
      month: "long",
      day: "numeric",
    },
  ).format(new Date());

  const leagueOptions = useMemo(
    () => [
      { value: "All leagues", label: t("allLeagues") },
      ...[...new Set(availableMatches.map((match) => match.competition))].map(
        (league) => ({
          value: league,
          label:
            league === "Premier League"
              ? t("premierLeague")
              : league === "Serie A"
                ? t("serieA")
                : league === "La Liga"
                  ? t("laLiga")
                  : league === "Bundesliga"
                    ? t("bundesliga")
                    : league === "Ligue 1"
                      ? t("ligue1")
                      : league,
        }),
      ),
    ],
    [availableMatches, t],
  );

  const filteredMatches = availableMatches.filter((match) => {
    const matchesDate =
      activeFilter === "All fixtures" ||
      (activeFilter === "Today"
        ? isInTodayWindow(match)
        : match.date === activeFilter);
    const matchesLeague =
      activeLeague === "All leagues" || match.competition === activeLeague;
    return matchesDate && matchesLeague;
  });
  const visibleMatches = filteredMatches.map((match) =>
    localizeMatch(match, locale),
  );
  const filtersWithLabels = [
    { value: "All fixtures" as const, label: t("allFixtures") },
    { value: "Today" as const, label: t("today") },
    { value: "Tomorrow" as const, label: t("tomorrow") },
  ];

  const spotlight =
    visibleMatches.find((match) => match.id === "arsenal-chelsea") ??
    visibleMatches[0];

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-screen-2xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-10 lg:pt-12">
        <div className="mb-8 flex flex-col justify-between gap-5 sm:mb-10 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              {t("numbersBehindGame")}
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {t("fixtureTitle")}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
              {isLiveData ? t("fixtureSubtitleLive") : t("fixtureSubtitle")}
            </p>
          </div>
          <div className="flex w-fit items-center gap-2 rounded-xl border border-border bg-card px-3.5 py-2.5">
            <CalendarDays
              size={16}
              className="text-primary"
              aria-hidden="true"
            />
            <span className="text-xs font-medium text-foreground">
              {currentDate}
            </span>
            <ChevronDown
              size={14}
              className="text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </div>

        {apiUnavailable && (
          <p
            role="status"
            className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-xs text-amber-800 dark:text-amber-200"
          >
            {t("fixtureApiUnavailable")}
            {apiErrorMessage && (
              <span className="mt-1 block opacity-80">{apiErrorMessage}</span>
            )}
          </p>
        )}

        <div className="mb-8 grid grid-cols-2 gap-3 sm:mb-10 sm:grid-cols-3">
          <div className="rounded-xl border border-border/80 bg-card/70 p-4 sm:px-5">
            <p className="text-xs text-muted-foreground">
              {t("matchesToExplore")}
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">
              {availableMatches.length.toString().padStart(2, "0")}
              <span className="ml-2 text-xs font-medium text-muted-foreground">
                {t("fixtures")}
              </span>
            </p>
          </div>
          <div className="rounded-xl border border-border/80 bg-card/70 p-4 sm:px-5">
            <p className="text-xs text-muted-foreground">
              {t("leaguesCovered")}
            </p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight">
              {leagueOptions.length - 1}
              <span className="ml-2 text-xs font-medium text-muted-foreground">
                {t("competitions")}
              </span>
            </p>
          </div>
          <div className="col-span-2 flex items-center justify-between gap-4 rounded-xl border border-border/80 bg-card/70 p-4 sm:col-span-1 sm:px-5">
            <div>
              <p className="text-xs text-muted-foreground">
                {isLiveData ? t("fixtureSource") : t("modelInsights")}
              </p>
              <p className="mt-1.5 text-sm font-semibold">
                {isLiveData ? "football-data.org" : t("formMeetsData")}
              </p>
            </div>
            <span className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
              <TrendingUp size={18} aria-hidden="true" />
            </span>
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
          <section aria-labelledby="fixtures-heading" className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2
                  id="fixtures-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  {t("findFixture")}
                </h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {isLiveData
                    ? t("fixturesRetrieved", { count: visibleMatches.length })
                    : t("matchesWithAi", { count: visibleMatches.length })}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                {isLiveData ? t("liveData") : t("aiPredictions")}
              </span>
            </div>

            <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
              {filtersWithLabels.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setActiveFilter(value)}
                  aria-pressed={activeFilter === value}
                  className={`min-h-10 shrink-0 rounded-lg border px-3.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    activeFilter === value
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            {activeFilter === "Today" && (
              <p className="mb-4 text-[11px] text-muted-foreground">
                {t("todayMatchWindow")}
              </p>
            )}

            <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
              {leagueOptions.map((league) => (
                <button
                  key={league.value}
                  type="button"
                  onClick={() => setActiveLeague(league.value)}
                  aria-pressed={activeLeague === league.value}
                  className={`min-h-9 shrink-0 rounded-full px-3 text-[11px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${
                    activeLeague === league.value
                      ? "bg-secondary text-foreground"
                      : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                  }`}
                >
                  {league.label}
                </button>
              ))}
            </div>

            {visibleMatches.length > 0 ? (
              <div className="grid gap-3.5 xl:grid-cols-2">
                {visibleMatches.map((match, index) => (
                  <FixtureCard key={match.id} match={match} index={index} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-card/50 px-5 py-12 text-center">
                <p className="text-sm font-medium">{t("noFixtures")}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t("tryDifferentFilter")}
                </p>
              </div>
            )}
          </section>

          <aside className="space-y-5 lg:sticky lg:top-24">
            {spotlight ? (
              <SpotlightMatch match={spotlight} />
            ) : (
              <div className="rounded-2xl border border-border bg-card p-5 text-sm text-muted-foreground">
                {t("chooseAnotherFilter")}
              </div>
            )}
            {!isLiveData && (
              <section className="rounded-2xl border border-border bg-card p-5">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold">{t("formGuide")}</h2>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {t("lastFive")}
                    </p>
                  </div>
                  <ArrowDownRight
                    size={16}
                    className="text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                {spotlight && (
                  <div className="space-y-3.5">
                    {[spotlight.home, spotlight.away].map((team) => (
                      <div
                        key={team.shortName}
                        className="flex items-center justify-between gap-3"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <TeamBadge
                            team={team}
                            size="sm"
                            className="size-7 text-[10px]"
                          />
                          <span className="truncate text-xs font-medium">
                            {team.name}
                          </span>
                        </div>
                        <FormDots form={team.form} />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
            <p className="px-1 text-[10px] leading-5 text-muted-foreground">
              {isLiveData ? t("liveHomeDisclaimer") : t("mockHomeDisclaimer")}
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
