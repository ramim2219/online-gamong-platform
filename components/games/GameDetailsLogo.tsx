"use client";

import { useState } from "react";
import Image from "next/image";
import type { Game } from "@/types/game";
import {
  gameArtwork,
  categoryArtwork,
} from "@/constants/game-artwork";

// Games with existing logos in non-standard locations.
const logoPaths: Record<string, string> = {
  "egg-catch": "/games/egg-catch/assets/logo.png",
  "bus-driving-3d": "/games/bus-driving-3d/menu/logo.png",
};

const headerArtwork: Record<string, string> = {
  "color-sort-puzzle": "/games/color-sort-puzzle/thumbnail-step8-header.webp",
  "number-tiles": "/games/number-tiles/thumbnail-step8-header.webp",
  "snake": "/games/snake/thumbnail-step8-header.webp",
  "egg-catch": "/games/egg-catch/assets/logo-step8-header.webp",
  "bus-driving-3d": "/games/bus-driving-3d/menu/logo-step8-header.webp"
};

interface GameDetailsLogoProps {
  game: Game;
}

export default function GameDetailsLogo({ game }: GameDetailsLogoProps) {
  // A new game only needs public/games/<slug>/logo.png.
  const logo = logoPaths[game.slug] ?? `/games/${game.slug}/logo.png`;
  // The three games without separate logos use a compact thumbnail fallback
  // immediately rather than requesting a non-existent logo.png first.
  const compact = headerArtwork[game.slug];
  const sources = [...new Set([
    compact,
    compact && !logoPaths[game.slug] ? undefined : logo,
    game.thumbnail,
  ].filter((src): src is string => Boolean(src)))];
  const [sourceIndex, setSourceIndex] = useState(0);
  const src = sources[sourceIndex];
  const artwork = gameArtwork[game.slug] ?? categoryArtwork[game.category];

  return (
    <div
      aria-hidden="true"
      className={`relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl sm:h-24 sm:w-24 ${
        src ? "bg-card" : `bg-linear-to-br ${artwork.gradient}`
      }`}
    >
      {src ? (
        <Image
          key={src}
          src={src}
          alt=""
          width={96}
          height={96}
          unoptimized
          className="h-full w-full object-contain p-1"
          onError={() => setSourceIndex((index) =>
            index === sourceIndex ? index + 1 : index
          )}
        />
      ) : (
        <span className="text-4xl">{artwork.emoji}</span>
      )}
    </div>
  );
}
