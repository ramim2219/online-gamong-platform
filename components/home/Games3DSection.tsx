
import { getGamesByType } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function Games3DSection() {
  const games = getGamesByType("3d").slice(0, 5);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="3D Games"
        description="Explore immersive three-dimensional worlds."
        href="/games?type=3d"
      />

      <GameGrid games={games} />
    </section>
  );
}
