
import type { Metadata } from "next";

import { Suspense } from "react";
import { Gamepad2 } from "lucide-react";

import Container from "@/components/shared/Container";
import Breadcrumb from "@/components/shared/Breadcrumb";
import PageHeader from "@/components/shared/PageHeader";

import GameExplorer from "@/components/discovery/GameExplorer";
import GameExplorerSkeleton from "@/components/discovery/GameExplorerSkeleton";

import { getAllGames } from "@/lib/game-utils";

export const metadata: Metadata = {
  title: "All Games",

  description:
    "Discover and play free online games directly in your browser. No downloads or registration required.",
};

export default function GamesPage() {
  const games = getAllGames().filter(
    (game) => game.status !== "draft"
  );

  return (
    <Container className="space-y-6 py-6 sm:space-y-8 sm:py-8">
      <Breadcrumb
        items={[
          {
            label: "All Games",
          },
        ]}
      />

      <PageHeader
        title="All Games"
        description="Discover and play your favorite free online games."
        icon={
          <Gamepad2
            size={32}
            aria-hidden="true"
          />
        }
      >
        <span className="text-sm font-semibold text-violet-300">
          {games.length}{" "}
          {games.length === 1 ? "Game" : "Games"}
        </span>
      </PageHeader>

      <Suspense
        fallback={<GameExplorerSkeleton />}
      >
        <GameExplorer games={games} />
      </Suspense>
    </Container>
  );
}
