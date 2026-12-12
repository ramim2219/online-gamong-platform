
"use client";

import { useState } from "react";
import Image from "next/image";

import type { Game } from "@/types/game";

import {
  gameArtwork,
  categoryArtwork,
} from "@/constants/game-artwork";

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
        <Image
          src={game.thumbnail}
          alt={`${game.title} thumbnail`}
          fill
          unoptimized
          sizes="(max-width: 359px) 100vw, (max-width: 767px) 50vw, (max-width: 1279px) 33vw, (max-width: 1535px) 25vw, 20vw"
          onError={() => setHasError(true)}
          className="object-cover transition-transform duration-300 motion-safe:group-hover:scale-105"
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
