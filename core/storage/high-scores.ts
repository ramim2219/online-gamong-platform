import { StorageAdapter } from "@/core/game-sdk/storage/StorageAdapter";

const storage = new StorageAdapter();

/**
 * Reads the same key used by GameSDK's ScoreManager.
 * This deliberately reuses the existing slug-based score identity.
 */
export function getGameHighScore(gameSlug: string): number {
  if (!gameSlug.trim()) return 0;

  const value = storage.get<unknown>(
    `high-score:${gameSlug}`,
    0
  );

  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return 0;
  }

  return Math.min(
    Number.MAX_SAFE_INTEGER,
    Math.max(0, Math.floor(value))
  );
}
