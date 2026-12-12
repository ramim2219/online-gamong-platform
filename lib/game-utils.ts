
import { games } from "@/data/games";

import type {
  Game,
  GameCategory,
  GameType,
  GameEngine,
} from "@/types/game";

export function getAllGames() {
  return [...games];
}

// Publicly visible games
export function getPublicGames() {
  return games.filter(
    (game) => game.status !== "draft"
  );
}

// Playable games only
export function getPublishedGames() {
  return games.filter(
    (game) => game.status === "published"
  );
}

export function getGameBySlug(slug: string) {
  return games.find(
    (game) => game.slug === slug
  );
}

export function getPublicGameBySlug(slug: string) {
  return getPublicGames().find(
    (game) => game.slug === slug
  );
}

export function getFeaturedGames() {
  return getPublishedGames().filter(
    (game) => game.featured
  );
}

export function getPopularGames() {
  return getPublishedGames().filter(
    (game) => game.popular
  );
}

export function getNewGames() {
  return getPublishedGames()
    .filter((game) => Boolean(game.releaseDate))
    .sort((a, b) =>
      (b.releaseDate ?? "").localeCompare(
        a.releaseDate ?? ""
      )
    );
}

export function getGamesByCategory(
  category: GameCategory
) {
  return getPublishedGames().filter(
    (game) => game.category === category
  );
}

export function getPublicGamesByCategory(
  category: string
) {
  return getPublicGames().filter(
    (game) => game.category === category
  );
}

export function getGamesByType(type: GameType) {
  return getPublishedGames().filter(
    (game) => game.type === type
  );
}

export function getPublicGamesByType(
  type: GameType
) {
  return getPublicGames().filter(
    (game) => game.type === type
  );
}

export function getGamesByEngine(
  engine: GameEngine
) {
  return getPublishedGames().filter(
    (game) => game.engine === engine
  );
}

export function getComingSoonGames() {
  return games.filter(
    (game) => game.status === "coming-soon"
  );
}

export function searchGames(query: string) {
  const search = query.trim().toLowerCase();

  const publishedGames = getPublishedGames();

  if (!search) {
    return publishedGames;
  }

  return publishedGames.filter((game) => {
    return (
      game.title.toLowerCase().includes(search) ||
      game.description.toLowerCase().includes(search) ||
      game.category.toLowerCase().includes(search) ||
      game.tags.some((tag) =>
        tag.toLowerCase().includes(search)
      )
    );
  });
}

// Related games ranked by relevance
export function getRelatedGames(
  currentGame: Game,
  limit = 4
) {
  return getPublicGames()
    .filter((game) => game.id !== currentGame.id)
    .map((game) => {
      let score = 0;

      if (game.category === currentGame.category) {
        score += 5;
      }

      if (game.type === currentGame.type) {
        score += 3;
      }

      if (game.engine === currentGame.engine) {
        score += 1;
      }

      const matchingTags = game.tags.filter(
        (tag) => currentGame.tags.includes(tag)
      );

      score += matchingTags.length;

      return { game, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.game);
}

// Game statistics
export function getGameStatistics() {
  const publicGames = getPublicGames();

  return {
    total: publicGames.length,

    published: publicGames.filter(
      (game) => game.status === "published"
    ).length,

    comingSoon: publicGames.filter(
      (game) => game.status === "coming-soon"
    ).length,

    games2D: publicGames.filter(
      (game) => game.type === "2d"
    ).length,

    games3D: publicGames.filter(
      (game) => game.type === "3d"
    ).length,
  };
}
