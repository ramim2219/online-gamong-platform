
import { getGamesByType } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function Games2DSection() {
  const games = getGamesByType("2d").slice(0, 5);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="2D Games"
        description="Enjoy classic and modern 2D gaming experiences."
        href="/games?type=2d"
      />

      <GameGrid games={games} />
    </section>
  );
}
