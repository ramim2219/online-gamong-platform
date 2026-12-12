
import { getComingSoonGames } from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

export default function ComingSoonGames() {
  const games = getComingSoonGames().slice(0, 10);

  if (games.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="Coming Soon"
        description="Exciting new games currently in development. Stay tuned!"
      />

      <GameGrid games={games} />
    </section>
  );
}
