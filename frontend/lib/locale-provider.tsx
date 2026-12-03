"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { Match } from "@/lib/match-types";

export type Locale = "en" | "my";
export type ColorMode = "dark" | "light";

const english = {
  brandTagline: "FOOTBALL INTELLIGENCE",
  skipContent: "Skip to content",
  languageLabel: "Language",
  englishLanguage: "English",
  myanmarLanguage: "Myanmar",
  themeLabel: "Color theme",
  switchToLight: "Switch to light mode",
  switchToDark: "Switch to dark mode",
  allFixtures: "All fixtures",
  today: "Today",
  todayMatchWindow:
    "Showing matches from 6:00 PM today through 6:00 AM tomorrow.",
  tomorrow: "Tomorrow",
  allLeagues: "All leagues",
  premierLeague: "Premier League",
  serieA: "Serie A",
  laLiga: "La Liga",
  bundesliga: "Bundesliga",
  ligue1: "Ligue 1",
  matchweek: "Matchweek {number}",
  matchday: "Matchday {number}",
  homeWinPick: "{team} to win",
  orDrawPick: "{team} or draw",
  expectedGoals: "Expected goals",
  possession: "Possession",
  shotsOnTarget: "Shots on target",
  homeAnalysis:
    "Arsenal's control at the Emirates and a more settled defensive shape give them the edge. Chelsea have enough pace to threaten on the break, but may struggle to sustain pressure against the league's most efficient press.",
  homeInsight1: "Arsenal have scored in 12 consecutive home matches.",
  homeInsight2: "Both teams scored in 4 of Chelsea's last 5 away fixtures.",
  homeInsight3: "Arsenal average 2.3 goals per game at home this season.",
  cityAnalysis:
    "A tight contest between two sides with strong recent form. City's home advantage and ability to dominate possession tip a finely balanced matchup toward the hosts.",
  cityInsight1: "Both teams have scored in 7 of the last 8 meetings.",
  cityInsight2: "City are unbeaten in their last 10 home league games.",
  cityInsight3: "Liverpool have scored first in 4 of their last 5 matches.",
  interAnalysis:
    "Inter's attacking depth and home form make them favourites, though Juventus have been difficult to break down. Expect a tactical first half with the hosts creating the clearer chances.",
  interInsight1:
    "Inter have kept clean sheets in 4 of their last 6 home games.",
  interInsight2:
    "Juventus have conceded fewer than one goal per game this season.",
  interInsight3: "The last 3 league meetings produced 5 total goals.",
  madridAnalysis:
    "The Madrid derby is rarely straightforward, but the hosts' home advantage and transition threat give them a narrow edge in a likely close encounter.",
  madridInsight1: "Real Madrid are unbeaten in their last 8 home matches.",
  madridInsight2: "Atlético have scored in 9 consecutive away matches.",
  madridInsight3: "Both teams scored in 5 of the last 6 derbies.",
  bayernAnalysis:
    "Bayern's relentless home attack is a difficult test for any defence. Dortmund can cause problems in transition, but Bayern's recent record in this fixture is compelling.",
  bayernInsight1:
    "Bayern have scored 3 or more goals in 6 of their last 8 home games.",
  bayernInsight2: "Dortmund have conceded in 5 consecutive away matches.",
  bayernInsight3: "Bayern are unbeaten in 7 of the last 8 meetings.",
  psgAnalysis:
    "PSG's home dominance and depth across the front line put them in a strong position. Marseille's intensity should make the opening stages competitive.",
  psgInsight1: "PSG have won 8 of their last 9 home league fixtures.",
  psgInsight2: "Marseille have scored in 6 of their last 7 away games.",
  psgInsight3: "PSG have won 4 of the last 5 meetings at the Parc des Princes.",
  numbersBehindGame: "Solely with the intention of helping you win at 1xbet",
  fixtureTitle: "Matchday fixtures",
  fixtureSubtitle: "Explore upcoming matches, form, and data-led predictions.",
  fixtureSubtitleLive: "Place your bets based on AI predictions.",
  dateLabel: "Monday, November 30",
  matchesToExplore: "Matches to explore",
  fixtures: "fixtures",
  leaguesCovered: "Leagues covered",
  competitions: "competitions",
  modelInsights: "Model insights",
  formMeetsData: "Form meets data",
  fixtureSource: "Data source",
  findFixture: "Find a fixture",
  matchesWithAi: "{count} matches with AI analysis",
  fixturesRetrieved: "{count} fixtures from football-data.org",
  aiPredictions: "AI PREDICTIONS",
  liveData: "LIVE FIXTURES",
  aiPrediction: "AI prediction",
  predictionUnavailable: "AI prediction not available",
  predictionUnavailableDetail:
    "The prediction service could not provide a preview. Check the backend Groq configuration and try again later.",
  fixtureApiUnavailable:
    "Live fixtures are unavailable. Showing sample fixtures instead.",
  loadingFixtures: "Loading current fixtures…",
  matchDetailsUnavailable: "Live match details are currently unavailable.",
  liveHomeDisclaimer:
    "Fixtures are supplied by football-data.org. AI predictions are generated on demand from fixture details on each match page.",
  liveDetailDisclaimer:
    "AI estimates use fixture details only. Recent form, injuries, odds, standings, and player data are not included. These are not calibrated forecasts or betting advice.",
  formUnavailable: "Recent form is not available from the fixture feed.",
  confidence: "CONFIDENCE",
  goalMarkets: "Goal markets",
  marketsFromScore: "Selections based on the predicted score",
  totalGoals: "Total goals",
  projectedGoals: "{count} projected",
  goalLine: "goal",
  over: "Over",
  under: "Under",
  bothTeamsToScore: "Both teams to score",
  teamsToScore: "Teams to score",
  yes: "Yes",
  no: "No",
  marketsDisclaimer:
    "These picks are derived from the predicted score, not separate odds or player data. They are estimates, not betting advice.",
  viewMatchAnalysis: "View match analysis",
  viewPredictionFor: "View {home} versus {away} prediction",
  viewFixtureFor: "View {home} versus {away} fixture details",
  matchToWatch: "MATCH TO WATCH",
  aiPick: "AI pick",
  fullAnalysis: "Full analysis",
  noFixtures: "No fixtures in this view",
  tryDifferentFilter: "Try a different date or competition.",
  chooseAnotherFilter: "Choose another filter to see a featured match.",
  formGuide: "Form guide",
  lastFive: "Last five matches",
  mockHomeDisclaimer:
    "Predictions are illustrative mock data for the interface demo and are not live odds or betting advice.",
  homeWin: "Home win",
  draw: "Draw",
  awayWin: "Away win",
  probability: "Probability",
  probabilityExplanation:
    "Estimated outcome probabilities based on form, venue, and team performance data.",
  allFixturesLink: "All fixtures",
  upcoming: "UPCOMING",
  home: "HOME",
  away: "AWAY",
  predictedScore: "Predicted score",
  aiMatchVerdict: "AI MATCH VERDICT",
  mostLikelyScore: "Most likely score",
  recentForm: "Recent form",
  lastFiveCompetitions: "Last five matches in all competitions",
  win: "Win",
  loss: "Loss",
  matchInsights: "Match insights",
  insightDescription: "Signals contributing to this prediction",
  winProbability: "Win probability",
  aiEstimated: "AI estimated outcomes",
  estimatedStats: "Expected stats",
  modelComparison: "Modelled match comparison",
  mockDetailDisclaimer:
    "This match preview uses mock data for demonstration only. It is not live information or betting advice.",
  basedOnForm: "Based on form, venue, and team performance.",
  homeWinProbability: "Home win probability",
  drawProbability: "Draw probability",
  awayWinProbability: "Away win probability",
} as const;

const myanmar: Record<keyof typeof english, string> = {
  brandTagline: "ဘောလုံးအချက်အလက်",
  skipContent: "အကြောင်းအရာသို့ ကျော်ရန်",
  languageLabel: "ဘာသာစကား",
  englishLanguage: "အင်္ဂလိပ်",
  myanmarLanguage: "မြန်မာ",
  themeLabel: "အရောင်အပြင်အဆင်",
  switchToLight: "အလင်းရောင်ပုံစံသို့ ပြောင်းရန်",
  switchToDark: "အမှောင်ပုံစံသို့ ပြောင်းရန်",
  allFixtures: "ပွဲစဉ်အားလုံး",
  today: "ယနေ့",
  todayMatchWindow: "ယနေ့ ညနေ ၆ နာရီမှ မနက်ဖြန် နံနက် ၆ နာရီအထိ ပွဲစဉ်များကို ပြသထားသည်။",
  tomorrow: "မနက်ဖြန်",
  allLeagues: "လိဂ်အားလုံး",
  premierLeague: "ပရီးမီးယားလိဂ်",
  serieA: "စီးရီးအေ",
  laLiga: "လာလီဂါ",
  bundesliga: "ဘွန်ဒက်စ်လီဂါ",
  ligue1: "လီဂူးဝမ်း",
  matchweek: "ပွဲစဉ်ပတ် {number}",
  matchday: "ပွဲနေ့ {number}",
  homeWinPick: "{team} အနိုင်ရမည်",
  orDrawPick: "{team} သို့မဟုတ် သရေ",
  expectedGoals: "မျှော်မှန်းဂိုး",
  possession: "ဘောလုံးပိုင်ဆိုင်မှု",
  shotsOnTarget: "ဂိုးပေါက်တည့်ကန်ချက်",
  homeAnalysis:
    "အမ်းမရိတ်စ်ကွင်းတွင် အာဆင်နယ်၏ ထိန်းချုပ်ကစားမှုနှင့် ပိုမိုတည်ငြိမ်သော ခံစစ်ပုံစံက အသာစီးရစေသည်။ ချယ်လ်ဆီးတွင် တန်ပြန်တိုက်စစ်အတွက် အရှိန်ရှိသော်လည်း ပြိုင်ဘက်၏ ဖိအားကို ကြာရှည်ခံနိုင်ရန် ခက်ခဲနိုင်သည်။",
  homeInsight1: "အာဆင်နယ်သည် အိမ်ကွင်းပွဲ ၁၂ ပွဲဆက်တိုက် ဂိုးသွင်းထားသည်။",
  homeInsight2: "ချယ်လ်ဆီး၏ နောက်ဆုံးအဝေးကွင်း ၅ ပွဲအနက် ၄ ပွဲတွင် နှစ်သင်းလုံး ဂိုးသွင်းခဲ့သည်။",
  homeInsight3: "အာဆင်နယ်သည် ယခုရာသီ အိမ်ကွင်းတစ်ပွဲလျှင် ပျမ်းမျှ ၂.၃ ဂိုး သွင်းထားသည်။",
  cityAnalysis:
    "လတ်တလောပုံစံကောင်းနေသည့် အသင်းနှစ်သင်း၏ အကြိတ်အနယ်ပွဲစဉ်ဖြစ်သည်။ မန်စီးတီး၏ အိမ်ကွင်းအားသာချက်နှင့် ဘောလုံးပိုင်ဆိုင်မှုကို ထိန်းချုပ်နိုင်မှုက အိမ်ရှင်ဘက်သို့ အသာစီးပေးသည်။",
  cityInsight1: "နောက်ဆုံးတွေ့ဆုံမှု ၈ ပွဲအနက် ၇ ပွဲတွင် နှစ်သင်းလုံး ဂိုးသွင်းခဲ့သည်။",
  cityInsight2: "မန်စီးတီးသည် နောက်ဆုံးအိမ်ကွင်းလိဂ်ပွဲ ၁၀ ပွဲ ရှုံးပွဲမရှိသေးပါ။",
  cityInsight3: "လီဗာပူးသည် နောက်ဆုံး ၅ ပွဲအနက် ၄ ပွဲတွင် ဦးဆောင်ဂိုးသွင်းခဲ့သည်။",
  interAnalysis:
    "အင်တာမီလန်၏ တိုက်စစ်အင်အားနှင့် အိမ်ကွင်းပုံစံက သူတို့ကို ရေပန်းစားစေသည်။ ဂျူဗင်တပ်စ်၏ ခံစစ်ကို ဖြိုဖျက်ရန်ခက်ခဲနိုင်သဖြင့် အိမ်ရှင်က ပိုမိုရှင်းလင်းသော အခွင့်အရေးများ ဖန်တီးနိုင်မည်ဟု ခန့်မှန်းရသည်။",
  interInsight1: "အင်တာမီလန်သည် နောက်ဆုံးအိမ်ကွင်း ၆ ပွဲအနက် ၄ ပွဲ ဂိုးမပေးခဲ့ပါ။",
  interInsight2: "ဂျူဗင်တပ်စ်သည် ယခုရာသီ တစ်ပွဲလျှင် တစ်ဂိုးထက်နည်းသာ ခွင့်ပြုထားသည်။",
  interInsight3: "နောက်ဆုံးလိဂ်တွေ့ဆုံမှု ၃ ပွဲတွင် စုစုပေါင်း ၅ ဂိုး ရှိခဲ့သည်။",
  madridAnalysis:
    "မက်ဒရစ်ဒါဘီသည် ခန့်မှန်းရခက်သော်လည်း အိမ်ကွင်းအားသာချက်နှင့် လျင်မြန်သော တန်ပြန်တိုက်စစ်ကြောင့် အိမ်ရှင်အသင်းက အနည်းငယ်အသာရနိုင်သည်။",
  madridInsight1: "ရီးယဲလ်မက်ဒရစ်သည် နောက်ဆုံးအိမ်ကွင်း ၈ ပွဲ ရှုံးပွဲမရှိပါ။",
  madridInsight2: "အက်သလက်တီကိုသည် အဝေးကွင်း ၉ ပွဲဆက် ဂိုးသွင်းထားသည်။",
  madridInsight3: "နောက်ဆုံးဒါဘီ ၆ ပွဲအနက် ၅ ပွဲတွင် နှစ်သင်းလုံး ဂိုးသွင်းခဲ့သည်။",
  bayernAnalysis:
    "ဘိုင်ယန်၏ အိမ်ကွင်းတိုက်စစ်သည် ခံစစ်တိုင်းအတွက် ခက်ခဲသော စမ်းသပ်မှုဖြစ်သည်။ ဒေါ့မွန်က တန်ပြန်တိုက်စစ်ဖြင့် အန္တရာယ်ပေးနိုင်သော်လည်း ယခင်တွေ့ဆုံမှုရလဒ်များက ဘိုင်ယန်ဘက်သို့ အလေးသာစေသည်။",
  bayernInsight1: "ဘိုင်ယန်သည် နောက်ဆုံးအိမ်ကွင်း ၈ ပွဲအနက် ၆ ပွဲတွင် ၃ ဂိုးနှင့်အထက် သွင်းခဲ့သည်။",
  bayernInsight2: "ဒေါ့မွန်သည် အဝေးကွင်း ၅ ပွဲဆက်တိုက် ဂိုးပေးထားသည်။",
  bayernInsight3: "ဘိုင်ယန်သည် နောက်ဆုံးတွေ့ဆုံမှု ၈ ပွဲအနက် ၇ ပွဲ ရှုံးပွဲမရှိပါ။",
  psgAnalysis:
    "PSG ၏ အိမ်ကွင်းလွှမ်းမိုးမှုနှင့် တိုက်စစ်အင်အားကြောင့် အသာစီးရနိုင်သည်။ မာဆေးလ်၏ ပြင်းထန်သော ကစားပုံကြောင့် ပွဲအစပိုင်းမှာ အကြိတ်အနယ်ရှိနိုင်သည်။",
  psgInsight1: "PSG သည် နောက်ဆုံးအိမ်ကွင်းလိဂ်ပွဲ ၉ ပွဲအနက် ၈ ပွဲ အနိုင်ရထားသည်။",
  psgInsight2: "မာဆေးလ်သည် နောက်ဆုံးအဝေးကွင်း ၇ ပွဲအနက် ၆ ပွဲ ဂိုးသွင်းခဲ့သည်။",
  psgInsight3: "PSG သည် Parc des Princes တွင် နောက်ဆုံးတွေ့ဆုံမှု ၅ ပွဲအနက် ၄ ပွဲ အနိုင်ရခဲ့သည်။",
  numbersBehindGame: "AI ခန့်မှန်းချက်တွေကြည့်ပြီး လောင်းကြပါ",
  fixtureTitle: "ယနေ့ပွဲစဉ်များ",
  fixtureSubtitle: "လာမည့်ပွဲများ၊ အသင်းပုံစံနှင့် အချက်အလက်အခြေပြု ခန့်မှန်းချက်များကို ကြည့်ရှုပါ။",
  fixtureSubtitleLive: "1xbet တွင် သင် အနိုင်ရရှိစေရန် ကူညီပေးလိုသည့် ရည်ရွယ်ချက်တစ်ခုတည်းဖြင့်သာ",
  dateLabel: "တနင်္လာ၊ နိုဝင်ဘာ ၃၀",
  matchesToExplore: "ကြည့်ရှုနိုင်သောပွဲများ",
  fixtures: "ပွဲစဉ်",
  leaguesCovered: "ပါဝင်သောလိဂ်များ",
  competitions: "လိဂ်များ",
  modelInsights: "မော်ဒယ်သုံးသပ်ချက်",
  formMeetsData: "ပုံစံနှင့် အချက်အလက်",
  fixtureSource: "အချက်အလက်ရင်းမြစ်",
  findFixture: "ပွဲစဉ်ရှာရန်",
  matchesWithAi: "AI သုံးသပ်ချက်ပါသော ပွဲ {count} ပွဲ",
  fixturesRetrieved: "football-data.org မှ ပွဲစဉ် {count} ပွဲ",
  aiPredictions: "AI ခန့်မှန်းချက်များ",
  liveData: "တိုက်ရိုက်ပွဲစဉ်များ",
  aiPrediction: "AI ခန့်မှန်းချက်",
  predictionUnavailable: "AI ခန့်မှန်းချက် မရရှိသေးပါ",
  predictionUnavailableDetail:
    "AI သုံးသပ်ချက်ကို ယခုမရရှိနိုင်ပါ။ Backend ရှိ Groq ပြင်ဆင်မှုကို စစ်ဆေးပြီး နောက်မှ ထပ်ကြိုးစားပါ။",
  fixtureApiUnavailable: "တိုက်ရိုက်ပွဲစဉ်များကို မရရှိနိုင်ပါ။ နမူနာပွဲစဉ်များကို အစားထိုးပြသထားသည်။",
  loadingFixtures: "လက်ရှိပွဲစဉ်များကို ဖွင့်နေသည်…",
  matchDetailsUnavailable: "တိုက်ရိုက်ပွဲစဉ်အသေးစိတ်ကို ယခုမရရှိနိုင်ပါ။",
  liveHomeDisclaimer:
    "ပွဲစဉ်များကို football-data.org မှ ရယူထားသည်။ ပွဲစာမျက်နှာတစ်ခုစီတွင်သာ ပွဲအချက်အလက်အပေါ် အခြေခံ၍ AI ခန့်မှန်းချက်ကို တောင်းဆိုပါသည်။",
  liveDetailDisclaimer:
    "AI ခန့်မှန်းချက်သည် ပွဲစဉ်အချက်အလက်များကိုသာ အသုံးပြုပြီး အသင်းပုံစံ၊ ဒဏ်ရာ၊ အလေးကြေး၊ ကစားသမားနှင့် အမှတ်ပေးဇယား အချက်အလက်များ မပါဝင်ပါ။ တိကျသေချာသော ခန့်မှန်းချက် သို့မဟုတ် လောင်းကစားအကြံပြုချက် မဟုတ်ပါ။",
  formUnavailable: "ပွဲစဉ်ဒေတာတွင် လတ်တလောအသင်းပုံစံ မပါဝင်ပါ။",
  confidence: "ယုံကြည်မှု",
  goalMarkets: "ဂိုးစျေးကွက် ခန့်မှန်းချက်များ",
  marketsFromScore: "ခန့်မှန်းရလဒ်အပေါ် အခြေခံထားသည်",
  totalGoals: "စုစုပေါင်းဂိုး",
  projectedGoals: "ခန့်မှန်းဂိုး {count} ဂိုး",
  goalLine: "ဂိုးလိုင်း",
  over: "အပေါ်",
  under: "အောက်",
  bothTeamsToScore: "နှစ်သင်းလုံး ဂိုးသွင်းမည်",
  teamsToScore: "ဂိုးသွင်းနိုင်သော အသင်းများ",
  yes: "ရှိ",
  no: "မရှိ",
  marketsDisclaimer:
    "ဤရွေးချယ်မှုများသည် ခန့်မှန်းရလဒ်မှ ဆင်းသက်ထားခြင်းဖြစ်ပြီး အလေးကြေး သို့မဟုတ် ကစားသမားအချက်အလက်ကို အသုံးမပြုပါ။ လောင်းကစားအကြံပြုချက် မဟုတ်ပါ။",
  viewMatchAnalysis: "ပွဲသုံးသပ်ချက်ကြည့်ရန်",
  viewPredictionFor: "{home} နှင့် {away} ပွဲ ခန့်မှန်းချက်ကြည့်ရန်",
  viewFixtureFor: "{home} နှင့် {away} ပွဲစဉ်အသေးစိတ်ကြည့်ရန်",
  matchToWatch: "စောင့်ကြည့်ရန်ပွဲ",
  aiPick: "AI ရွေးချယ်ချက်",
  fullAnalysis: "သုံးသပ်ချက်အပြည့်အစုံ",
  noFixtures: "ဤရွေးချယ်မှုတွင် ပွဲမရှိပါ",
  tryDifferentFilter: "အခြားရက်စွဲ သို့မဟုတ် လိဂ်ကို ရွေးကြည့်ပါ။",
  chooseAnotherFilter: "အသားပေးပွဲကြည့်ရန် အခြားစစ်ထုတ်မှုကို ရွေးပါ။",
  formGuide: "လတ်တလောပုံစံ",
  lastFive: "နောက်ဆုံး ၅ ပွဲ",
  mockHomeDisclaimer:
    "ဤခန့်မှန်းချက်များသည် နမူနာအချက်အလက်များသာဖြစ်ပြီး တိုက်ရိုက်အလေးကြေး သို့မဟုတ် လောင်းကစားအကြံပြုချက် မဟုတ်ပါ။",
  homeWin: "အိမ်ရှင်အနိုင်",
  draw: "သရေ",
  awayWin: "ဧည့်သည်အနိုင်",
  probability: "ဖြစ်နိုင်ခြေ",
  probabilityExplanation:
    "အသင်းပုံစံ၊ အိမ်ကွင်းအားသာချက်နှင့် စွမ်းဆောင်ရည်အပေါ် အခြေခံထားသော ဖြစ်နိုင်ခြေ ခန့်မှန်းချက်။",
  allFixturesLink: "ပွဲစဉ်အားလုံး",
  upcoming: "မကစားရသေး",
  home: "အိမ်ရှင်",
  away: "ဧည့်သည်",
  predictedScore: "ခန့်မှန်းရလဒ်",
  aiMatchVerdict: "AI ပွဲသုံးသပ်ချက်",
  mostLikelyScore: "ဖြစ်နိုင်ခြေအများဆုံးရလဒ်",
  recentForm: "လတ်တလောပုံစံ",
  lastFiveCompetitions: "ပြိုင်ပွဲအားလုံးမှ နောက်ဆုံး ၅ ပွဲ",
  win: "နိုင်",
  loss: "ရှုံး",
  matchInsights: "ပွဲအချက်အလက်သုံးသပ်ချက်",
  insightDescription: "ဤခန့်မှန်းချက်ကို ပံ့ပိုးပေးသော အချက်များ",
  winProbability: "အနိုင်ရနိုင်ခြေ",
  aiEstimated: "AI ၏ ခန့်မှန်းရလဒ်",
  estimatedStats: "မျှော်မှန်းကိန်းဂဏန်းများ",
  modelComparison: "မော်ဒယ်ခန့်မှန်း နှိုင်းယှဉ်ချက်",
  mockDetailDisclaimer:
    "ဤပွဲအကြိုသုံးသပ်ချက်သည် နမူနာအချက်အလက်များသာဖြစ်သည်။ တိုက်ရိုက်အချက်အလက် သို့မဟုတ် လောင်းကစားအကြံပြုချက် မဟုတ်ပါ။",
  basedOnForm: "ပုံစံ၊ ကွင်းအခြေအနေနှင့် အသင်းစွမ်းဆောင်ရည်အပေါ် အခြေခံ၍ ခန့်မှန်းထားသည်။",
  homeWinProbability: "အိမ်ရှင်အနိုင် ဖြစ်နိုင်ခြေ",
  drawProbability: "သရေ ဖြစ်နိုင်ခြေ",
  awayWinProbability: "ဧည့်သည်အနိုင် ဖြစ်နိုင်ခြေ",
} as const;

type TranslationKey = keyof typeof english;
type TranslationValues = Record<string, string | number>;
type LocaleContextValue = {
  locale: Locale;
  colorMode: ColorMode;
  setLocale: (locale: Locale) => void;
  toggleColorMode: () => void;
  t: (key: TranslationKey, values?: TranslationValues) => string;
};

const localeContext = createContext<LocaleContextValue | null>(null);
const preferencesChanged = "matchday-preferences-changed";

function subscribeToPreferences(onChange: () => void) {
  window.addEventListener(preferencesChanged, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(preferencesChanged, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function getLocaleSnapshot(): Locale {
  return window.localStorage.getItem("matchday-locale") === "my" ? "my" : "en";
}

function getLocaleServerSnapshot(): Locale {
  return "en";
}

function getColorModeSnapshot(): ColorMode {
  return window.localStorage.getItem("matchday-color-mode") === "light"
    ? "light"
    : "dark";
}

function getColorModeServerSnapshot(): ColorMode {
  return "dark";
}

function savePreference(key: string, value: string) {
  window.localStorage.setItem(key, value);

  if (key === "matchday-color-mode") {
    const root = document.documentElement;
    root.classList.toggle("dark", value === "dark");
    root.style.colorScheme = value;
  }

  if (key === "matchday-locale") {
    document.documentElement.lang = value === "my" ? "my" : "en";
  }

  window.dispatchEvent(new Event(preferencesChanged));
}

const mockMatchTranslations: Record<
  string,
  Partial<
    Pick<Match, "competition" | "round" | "analysis" | "insights"> & {
      pick: string;
      statLabels: string[];
    }
  >
> = {
  "arsenal-chelsea": {
    competition: myanmar.premierLeague,
    round: "ပွဲစဉ်ပတ် ၁၄",
    pick: "အာဆင်နယ် အနိုင်ရမည်",
    analysis: myanmar.homeAnalysis,
    insights: [
      myanmar.homeInsight1,
      myanmar.homeInsight2,
      myanmar.homeInsight3,
    ],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
  "man-city-liverpool": {
    competition: myanmar.premierLeague,
    round: "ပွဲစဉ်ပတ် ၁၄",
    pick: "မန်စီးတီး အနိုင်ရမည်",
    analysis: myanmar.cityAnalysis,
    insights: [
      myanmar.cityInsight1,
      myanmar.cityInsight2,
      myanmar.cityInsight3,
    ],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
  "inter-juventus": {
    competition: myanmar.serieA,
    round: "ပွဲစဉ်ပတ် ၁၄",
    pick: "အင်တာမီလန် သို့မဟုတ် သရေ",
    analysis: myanmar.interAnalysis,
    insights: [
      myanmar.interInsight1,
      myanmar.interInsight2,
      myanmar.interInsight3,
    ],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
  "real-atletico": {
    competition: myanmar.laLiga,
    round: "ပွဲနေ့ ၁၅",
    pick: "ရီးယဲလ်မက်ဒရစ် အနိုင်ရမည်",
    analysis: myanmar.madridAnalysis,
    insights: [
      myanmar.madridInsight1,
      myanmar.madridInsight2,
      myanmar.madridInsight3,
    ],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
  "bayern-dortmund": {
    competition: myanmar.bundesliga,
    round: "ပွဲနေ့ ၁၃",
    pick: "ဘိုင်ယန်မြူးနစ် အနိုင်ရမည်",
    analysis: myanmar.bayernAnalysis,
    insights: [
      myanmar.bayernInsight1,
      myanmar.bayernInsight2,
      myanmar.bayernInsight3,
    ],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
  "psg-marseille": {
    competition: myanmar.ligue1,
    round: "ပွဲနေ့ ၁၄",
    pick: "PSG အနိုင်ရမည်",
    analysis: myanmar.psgAnalysis,
    insights: [myanmar.psgInsight1, myanmar.psgInsight2, myanmar.psgInsight3],
    statLabels: [
      myanmar.expectedGoals,
      myanmar.possession,
      myanmar.shotsOnTarget,
    ],
  },
};

export function localizeMatch(match: Match, locale: Locale): Match {
  if (locale === "en") {
    return match;
  }

  const translation = mockMatchTranslations[match.id];
  if (!translation) {
    return match;
  }

  return {
    ...match,
    competition: translation.competition ?? match.competition,
    round: translation.round ?? match.round,
    analysis: translation.analysis ?? match.analysis,
    insights: translation.insights ?? match.insights,
    stats: match.stats?.map((stat, index) => ({
      ...stat,
      label: translation.statLabels?.[index] ?? stat.label,
    })),
    prediction: match.prediction
      ? {
          ...match.prediction,
          pick: translation.pick ?? match.prediction.pick,
        }
      : undefined,
  };
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeToPreferences,
    getLocaleSnapshot,
    getLocaleServerSnapshot,
  );
  const colorMode = useSyncExternalStore(
    subscribeToPreferences,
    getColorModeSnapshot,
    getColorModeServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = locale === "my" ? "my" : "en";
    document.documentElement.classList.toggle("dark", colorMode === "dark");
    document.documentElement.style.colorScheme = colorMode;
  }, [locale, colorMode]);

  const setLocale = useCallback((nextLocale: Locale) => {
    savePreference("matchday-locale", nextLocale);
  }, []);

  const toggleColorMode = useCallback(() => {
    savePreference(
      "matchday-color-mode",
      colorMode === "dark" ? "light" : "dark",
    );
  }, [colorMode]);

  const t = useCallback(
    (key: TranslationKey, values?: TranslationValues) => {
      let value = (locale === "my" ? myanmar[key] : english[key]) as string;
      if (values) {
        for (const [name, replacement] of Object.entries(values)) {
          value = value.replaceAll(`{${name}}`, String(replacement));
        }
      }
      return value;
    },
    [locale],
  );

  const contextValue = useMemo(
    () => ({ locale, colorMode, setLocale, toggleColorMode, t }),
    [locale, colorMode, setLocale, toggleColorMode, t],
  );

  return (
    <localeContext.Provider value={contextValue}>
      {children}
    </localeContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(localeContext);
  if (!context) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return context;
}
