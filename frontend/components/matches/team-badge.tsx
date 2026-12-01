import { cn } from "@/lib/utils";
import type { MatchTeam } from "@/lib/match-types";

type TeamBadgeProps = {
  team: MatchTeam;
  size?: "sm" | "md" | "lg";
  className?: string;
};

const badgeSizes = {
  sm: "size-9 text-xs",
  md: "size-12 text-base",
  lg: "size-[4.5rem] text-2xl sm:size-20 sm:text-xl",
};

export function TeamBadge({
  team,
  size = "md",
  className,
}: TeamBadgeProps) {
  return (
    <span
      aria-label={`${team.name} badge`}
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-card shadow-lg shadow-black/10",
        badgeSizes[size],
        className,
      )}
    >
      <span
        className="absolute inset-0 grid place-items-center font-bold"
        style={{
          backgroundColor: team.color,
          color: team.textColor ?? "#ffffff",
        }}
      >
        {team.initials}
      </span>
      {team.crest && (
        <img
          src={team.crest}
          alt=""
          className="absolute inset-0 size-full object-contain p-[12%]"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
      )}
    </span>
  );
}
