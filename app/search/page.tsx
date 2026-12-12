
import type { Metadata } from "next";

import { Suspense } from "react";

import { Search } from "lucide-react";

import Container from "@/components/shared/Container";

import Breadcrumb from "@/components/shared/Breadcrumb";

import PageHeader from "@/components/shared/PageHeader";

import GameExplorer from "@/components/discovery/GameExplorer";

import GameExplorerSkeleton from "@/components/discovery/GameExplorerSkeleton";

import {
  getAllGames,
} from "@/lib/game-utils";

export const metadata: Metadata = {
  title: "Search Games",

  description:
    "Search and discover your favorite free online browser games.",

  robots: {
    index: false,
    follow: true,
  },
};

export default function SearchPage() {
  const games = getAllGames().filter(
    (game) => game.status !== "draft"
  );

  return (
    <Container className="space-y-7 py-6 sm:space-y-9 sm:py-8">
      <Breadcrumb
        items={[
          {
            label: "Search",
          },
        ]}
      />

      <PageHeader
        title="Search Games"
        description="Find games by name, category, description or tags."
        icon={
          <Search
            size={32}
            aria-hidden="true"
          />
        }
      />

      <Suspense
        fallback={
          <GameExplorerSkeleton />
        }
      >
        <GameExplorer games={games} />
      </Suspense>
    </Container>
  );
}
