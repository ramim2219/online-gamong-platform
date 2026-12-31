
"use client";

import { useState } from "react";

import type { Game } from "@/types/game";

import {
  gameArtwork,
  categoryArtwork,
} from "@/constants/game-artwork";

const responsiveThumbnails: Record<string, string> = {
  "/games/bus-driving-3d/thumbnail.webp": "/games/bus-driving-3d/thumbnail-step8-360.webp 360w, /games/bus-driving-3d/thumbnail-step8-720.webp 720w, /games/bus-driving-3d/thumbnail.webp 960w",
  "/games/color-sort-puzzle/thumbnail.webp": "/games/color-sort-puzzle/thumbnail-step8-360.webp 360w, /games/color-sort-puzzle/thumbnail-step8-720.webp 720w, /games/color-sort-puzzle/thumbnail.webp 960w",
  "/games/egg-catch/assets/thumbnail.webp": "/games/egg-catch/assets/thumbnail-step8-360.webp 360w, /games/egg-catch/assets/thumbnail-step8-720.webp 720w, /games/egg-catch/assets/thumbnail.webp 960w",
  "/games/number-tiles/thumbnail.webp": "/games/number-tiles/thumbnail-step8-360.webp 360w, /games/number-tiles/thumbnail.webp 512w",
  "/games/snake/thumbnail.webp": "/games/snake/thumbnail-step8-360.webp 360w, /games/snake/thumbnail-step8-720.webp 720w, /games/snake/thumbnail.webp 960w"
};

interface GameThumbnailProps {
  game: Game;
}

function ThumbnailImage({
  game,
}: GameThumbnailProps) {
  const [hasError, setHasError] =
    useState(false);

  const artwork =
    gameArtwork[game.slug] ??
    categoryArtwork[game.category];

  const showImage =
    game.status === "published" &&
    Boolean(game.thumbnail) &&
    !hasError;

  return (
    <div
      className={`@container relative aspect-[16/10] w-full min-w-0 overflow-hidden rounded-xl bg-linear-to-br ${artwork.gradient}`}
    >

      <div
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center"
      >
        <span className="text-4xl drop-shadow-2xl transition-transform duration-300 @min-[180px]:text-5xl @min-[240px]:text-7xl motion-safe:group-hover:scale-110">
          {artwork.emoji}
        </span>
      </div>

      {showImage && (
        // Static responsive variants avoid on-demand image conversion.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={game.thumbnail}
          srcSet={responsiveThumbnails[game.thumbnail]}
          alt={`${game.title} thumbnail`}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          sizes="(max-width: 359px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1535px) 25vw, 20vw"
          onError={() => setHasError(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/40 via-transparent to-transparent"
      />

      <div className="absolute inset-x-1.5 top-1.5 flex flex-wrap items-start justify-between gap-1 @min-[180px]:inset-x-2.5 @min-[180px]:top-2.5">

        <span className="rounded-md border border-white/15 bg-black/60 px-1.5 py-1 text-[10px] font-bold uppercase text-white">
          {game.type}
        </span>

        {game.status === "coming-soon" && (
          <span className="rounded-md bg-amber-400 px-1.5 py-1 text-[10px] font-bold text-black">
            <span className="@min-[160px]:hidden">
              Soon
            </span>

            <span className="hidden @min-[160px]:inline">
              Coming Soon
            </span>
          </span>
        )}

        {game.status === "draft" && (
          <span className="rounded-md bg-slate-600 px-1.5 py-1 text-[10px] font-bold text-white">
            Draft
          </span>
        )}

      </div>

    </div>
  );
}

export default function GameThumbnail({
  game,
}: GameThumbnailProps) {
  return (
    <ThumbnailImage
      key={`${game.id}:${game.thumbnail}`}
      game={game}
    />
  );
}
