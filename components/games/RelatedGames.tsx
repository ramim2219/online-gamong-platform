
import type { Game } from "@/types/game";

import {
  getRelatedGames,
} from "@/lib/game-utils";

import SectionHeader from "@/components/shared/SectionHeader";
import GameGrid from "@/components/games/GameGrid";

interface RelatedGamesProps {
  game: Game;
}

export default function RelatedGames({
  game,
}: RelatedGamesProps) {
  const relatedGames =
    getRelatedGames(game, 4);

  if (relatedGames.length === 0) {
    return null;
  }

  return (
    <section>
      <SectionHeader
        title="Related Games"
        description="Discover more games you might enjoy."
        href="/games"
      />

      <GameGrid games={relatedGames} />
    </section>
  );
}
