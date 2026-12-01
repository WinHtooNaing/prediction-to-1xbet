"use client";

import Link from "next/link";
import { CircleDot, Languages, Moon, Sun } from "lucide-react";
import { useLocale } from "@/lib/locale-provider";

export function SiteHeader() {
  const { locale, colorMode, setLocale, toggleColorMode, t } = useLocale();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/80 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[4.5rem] max-w-screen-2xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          aria-label="Matchday AI home"
          className="inline-flex min-w-0 items-center gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
            <CircleDot aria-hidden="true" size={21} strokeWidth={1.8} />
          </span>
          <span className="min-w-0">
            <span className="block whitespace-nowrap text-[15px] font-semibold tracking-tight text-foreground">
              Matchday <span className="text-primary">AI</span>
            </span>
            <span className="hidden text-[9px] font-medium tracking-[0.18em] text-muted-foreground sm:block">
              {t("brandTagline")}
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            role="group"
            aria-label={t("languageLabel")}
            className="inline-flex items-center gap-0.5 rounded-xl border border-border bg-card p-1"
          >
            <Languages
              aria-hidden="true"
              size={15}
              className="ml-1.5 mr-1 text-muted-foreground"
            />
            <button
              type="button"
              aria-label={t("englishLanguage")}
              aria-pressed={locale === "en"}
              onClick={() => setLocale("en")}
              className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                locale === "en"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              EN
            </button>
            <button
              type="button"
              aria-label={t("myanmarLanguage")}
              aria-pressed={locale === "my"}
              onClick={() => setLocale("my")}
              lang="my"
              className={`min-h-8 rounded-lg px-2.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring ${
                locale === "my"
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              မြန်
            </button>
          </div>
          <button
            type="button"
            aria-pressed={colorMode === "light"}
            aria-label={
              colorMode === "dark" ? t("switchToLight") : t("switchToDark")
            }
            title={
              colorMode === "dark" ? t("switchToLight") : t("switchToDark")
            }
            onClick={toggleColorMode}
            className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {colorMode === "dark" ? (
              <Sun size={17} aria-hidden="true" />
            ) : (
              <Moon size={17} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

export function SkipLink() {
  const { t } = useLocale();

  return (
    <a
      href="#main-content"
      className="sr-only z-[100] rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:fixed focus:left-4 focus:top-4 focus:not-sr-only"
    >
      {t("skipContent")}
    </a>
  );
}
