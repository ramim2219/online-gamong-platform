
import type { Game } from "@/types/game";

import GameCard from "@/components/games/GameCard";

interface GameGridProps {
  games: Game[];

  className?: string;
}

export default function GameGrid({
  games,
  className = "",
}: GameGridProps) {
  const publicGames = games.filter(
    (game) => game.status !== "draft"
  );

  if (publicGames.length === 0) {
    return null;
  }

  return (
    <div
      className={[
        "grid w-full min-w-0",

        "grid-cols-1",

        "min-[360px]:grid-cols-2",

        "md:grid-cols-3",

        "xl:grid-cols-4",

        "2xl:grid-cols-5",

        "gap-3 sm:gap-4 xl:gap-5",

        className,
      ].join(" ")}
    >
      {publicGames.map((game) => (
        <GameCard
          key={game.id}
          game={game}
        />
      ))}
    </div>
  );
}
