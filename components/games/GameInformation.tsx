
import {
  Gamepad2,
  Layers,
  Monitor,
  Smartphone,
  Gauge,
  CalendarDays,
} from "lucide-react";

import type { Game } from "@/types/game";

interface GameInformationProps {
  game: Game;
}

export default function GameInformation({
  game,
}: GameInformationProps) {
  const information = [
    {
      label: "Game Type",
      value: game.type.toUpperCase(),
      icon: Gamepad2,
    },
    {
      label: "Game Engine",
      value: game.engine,
      icon: Layers,
    },
    {
      label: "Difficulty",
      value: game.difficulty,
      icon: Gauge,
    },
    {
      label: "Desktop Support",
      value: game.desktopSupported
        ? "Supported"
        : "Not Supported",
      icon: Monitor,
    },
    {
      label: "Mobile Support",
      value: game.mobileSupported
        ? "Supported"
        : "Not Supported",
      icon: Smartphone,
    },
    {
      label: "Release Date",
      value: game.releaseDate ?? "To be announced",
      icon: CalendarDays,
    },
  ];

  return (
    <section className="rounded-2xl border border-border bg-surface p-5 sm:p-6">

      <h2 className="text-lg font-bold text-foreground">
        Game Information
      </h2>

      {game.status === "coming-soon" && (
        <p className="mt-2 text-xs leading-relaxed text-muted">
          Planned specifications. Final features
          may change before release.
        </p>
      )}

      <dl className="mt-4 divide-y divide-border">
        {information.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="flex items-center justify-between gap-4 py-3.5"
            >
              <dt className="inline-flex items-center gap-2 text-sm text-muted">
                <Icon
                  size={17}
                  className="shrink-0 text-violet-400"
                />

                {item.label}
              </dt>

              <dd className="text-right text-sm font-medium capitalize text-foreground">
                {item.value}
              </dd>
            </div>
          );
        })}
      </dl>

      {game.tags.length > 0 && (
        <div className="mt-4 border-t border-border pt-4">
          <h3 className="mb-3 text-sm font-semibold text-foreground">
            Game Tags
          </h3>

          <div className="flex flex-wrap gap-2">
            {game.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg bg-card px-3 py-1.5 text-xs text-muted"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

    </section>
  );
}
