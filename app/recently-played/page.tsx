import type { Metadata } from "next";

import Container from "@/components/shared/Container";
import Breadcrumb from "@/components/shared/Breadcrumb";
import PageHeader from "@/components/shared/PageHeader";
import RecentlyPlayedGames from "@/components/games/RecentlyPlayedGames";

import { getPublicGames } from "@/lib/game-utils";

export const metadata: Metadata = {
  title: "Recently Played",
  description:
    "Find and replay the games you have played recently.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function RecentlyPlayedPage() {
  const games = getPublicGames();

  return (
    <Container className="space-y-7 py-6 sm:space-y-9 sm:py-8">
      <Breadcrumb
        items={[
          {
            label: "Recently Played",
          },
        ]}
      />

      <PageHeader
        title="Recently Played"
        description="Pick up where you left off and replay your recent games."
      />

      <RecentlyPlayedGames games={games} />
    </Container>
  );
}
