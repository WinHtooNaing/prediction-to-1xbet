import { Suspense } from "react";
import { connection } from "next/server";
import {
  FixtureBrowser,
  FixtureLoading,
} from "@/components/fixtures/fixture-browser";
import {
  getFixtureDateRange,
  getFixtures,
  isFootballApiError,
} from "@/lib/football-api";
import type { Match } from "@/lib/match-types";

async function LiveFixturesPage() {
  await connection();
  const { today, tomorrow } = getFixtureDateRange();
  let fixtures: Match[];
  let isLiveData = true;
  let apiErrorMessage: string | undefined;

  try {
    fixtures = await getFixtures(today, tomorrow);
  } catch (error) {
    if (!isFootballApiError(error)) {
      throw error;
    }

    fixtures = [];
    isLiveData = false;
    apiErrorMessage = error.message;
  }

  return (
    <FixtureBrowser
      matches={fixtures}
      isLiveData={isLiveData}
      apiUnavailable={!isLiveData}
      apiErrorMessage={apiErrorMessage}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<FixtureLoading />}>
      <LiveFixturesPage />
    </Suspense>
  );
}
