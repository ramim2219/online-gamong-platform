
import type { Metadata } from "next";

import { Suspense } from "react";

import { notFound } from "next/navigation";

import Container from "@/components/shared/Container";
import Breadcrumb from "@/components/shared/Breadcrumb";

import GameDetailsHeader from "@/components/games/GameDetailsHeader";
import GamePlayer from "@/components/games/GamePlayer";
import GameInformation from "@/components/games/GameInformation";
import GameInstructions from "@/components/games/GameInstructions";
import RelatedGames from "@/components/games/RelatedGames";

import {
  getPublicGames,
  getPublicGameBySlug,
} from "@/lib/game-utils";

interface GameDetailsPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export function generateStaticParams() {
  return getPublicGames().map((game) => ({
    slug: game.slug,
  }));
}

export async function generateMetadata({
  params,
}: GameDetailsPageProps): Promise<Metadata> {
  const { slug } = await params;

  const game = getPublicGameBySlug(slug);

  if (!game) {
    return {
      title: "Game Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const isPublished =
    game.status === "published";

  const title = isPublished
    ? `Play ${game.title} Online`
    : `${game.title} - Coming Soon`;

  const description =
    game.longDescription ??
    game.description;

  return {
    title,
    description,

    keywords: [
      game.title,
      game.category,
      ...game.tags,
      "free online games",
      "browser games",
    ],

    robots: {
      index: isPublished,
      follow: true,
    },

    openGraph: {
      title,
      description,
      type: "website",
    },
  };
}

function GameDetailsSkeleton() {
  return (
    <Container className="space-y-7 py-6 sm:py-8">
      <div
        role="status"
        aria-label="Loading game details"
        className="animate-pulse space-y-7"
      >
        <div className="h-4 w-56 rounded bg-card" />

        <div className="flex gap-5 rounded-2xl border border-border bg-surface p-6">
          <div className="h-24 w-24 shrink-0 rounded-xl bg-card" />

          <div className="flex-1 space-y-4">
            <div className="h-7 w-2/3 rounded bg-card" />

            <div className="h-4 w-full rounded bg-card" />

            <div className="h-4 w-1/2 rounded bg-card" />
          </div>
        </div>

        <div className="aspect-video rounded-2xl border border-border bg-surface" />

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="min-h-64 rounded-2xl bg-surface lg:col-span-2" />

          <div className="min-h-64 rounded-2xl bg-surface" />
        </div>
      </div>
    </Container>
  );
}

async function GameDetailsContent({
  params,
}: GameDetailsPageProps) {
  const { slug } = await params;

  const game = getPublicGameBySlug(slug);

  if (!game) {
    notFound();
  }

  return (
    <Container className="space-y-7 py-6 sm:space-y-9 sm:py-8">
      <Breadcrumb
        items={[
          {
            label: "Games",
            href: "/games",
          },
          {
            label: game.title,
          },
        ]}
      />

      <GameDetailsHeader game={game} />

      <GamePlayer game={game} />

      <div className="grid items-start gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <GameInstructions game={game} />
        </div>

        <div className="min-w-0">
          <GameInformation game={game} />
        </div>
      </div>

      <RelatedGames game={game} />
    </Container>
  );
}

export default function GameDetailsPage({
  params,
}: GameDetailsPageProps) {
  return (
    <Suspense fallback={<GameDetailsSkeleton />}>
      <GameDetailsContent params={params} />
    </Suspense>
  );
}
