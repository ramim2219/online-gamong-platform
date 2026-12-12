
import { getFeaturedGames } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function FeaturedGames() {
  const games = getFeaturedGames().slice(0, 5);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="Featured Games"
        description="Handpicked games worth playing."
        href="/games?sort=featured"
      />

      <GameGrid games={games} />
    </section>
  );
}
