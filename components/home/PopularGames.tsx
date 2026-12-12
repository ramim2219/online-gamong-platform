
import { getPopularGames } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function PopularGames() {
  const games = getPopularGames().slice(0, 5);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="Popular Games"
        description="Explore our selected popular games."
        href="/games?sort=popular"
      />

      <GameGrid games={games} />
    </section>
  );
}
