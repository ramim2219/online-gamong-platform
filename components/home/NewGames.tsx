
import { getNewGames } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function NewGames() {
  const games = getNewGames().slice(0, 5);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="New Games"
        description="Discover our latest game releases."
        href="/games?sort=newest"
      />

      <GameGrid games={games} />
    </section>
  );
}
