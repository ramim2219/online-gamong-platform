import { StorageAdapter } from "@/core/game-sdk/storage/StorageAdapter";

export const RECENTLY_PLAYED_KEY = "recently-played";
export const MAX_RECENTLY_PLAYED = 30;
export const RECENTLY_PLAYED_CHANGE_EVENT =
  "gaming-platform:recently-played-change";

function notifyRecentlyPlayedChange(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new Event(RECENTLY_PLAYED_CHANGE_EVENT)
    );
  }
}

export interface RecentlyPlayedRecord {
  gameId: string;
  slug: string;
  playedAt: number;
  playCount: number;
}

const storage = new StorageAdapter();

function isRecord(value: unknown): value is RecentlyPlayedRecord {
  if (!value || typeof value !== "object") return false;

  const record = value as Partial<RecentlyPlayedRecord>;

  return (
    typeof record.gameId === "string" &&
    record.gameId.length > 0 &&
    typeof record.slug === "string" &&
    record.slug.length > 0 &&
    typeof record.playedAt === "number" &&
    Number.isFinite(record.playedAt) &&
    typeof record.playCount === "number" &&
    Number.isFinite(record.playCount) &&
    record.playCount >= 1
  );
}

export function getRecentlyPlayed(): RecentlyPlayedRecord[] {
  const value = storage.get<unknown>(
    RECENTLY_PLAYED_KEY,
    []
  );

  if (!Array.isArray(value)) return [];

  return value
    .filter(isRecord)
    .sort((a, b) => b.playedAt - a.playedAt)
    .slice(0, MAX_RECENTLY_PLAYED);
}

export function recordRecentlyPlayed(
  gameId: string,
  slug: string,
  playedAt = Date.now()
): RecentlyPlayedRecord[] {
  if (
    !gameId.trim() ||
    !slug.trim() ||
    !Number.isFinite(playedAt)
  ) {
    return getRecentlyPlayed();
  }

  const previous = getRecentlyPlayed();
  const existing = previous.find(
    (record) => record.slug === slug
  );

  const nextRecord: RecentlyPlayedRecord = {
    gameId,
    slug,
    playedAt,
    playCount: (existing?.playCount ?? 0) + 1,
  };

  const next = [
    nextRecord,
    ...previous.filter(
      (record) => record.slug !== slug
    ),
  ].slice(0, MAX_RECENTLY_PLAYED);

  storage.set(RECENTLY_PLAYED_KEY, next);
  notifyRecentlyPlayedChange();

  return next;
}

export function removeRecentlyPlayed(
  slug: string
): RecentlyPlayedRecord[] {
  const next = getRecentlyPlayed().filter(
    (record) => record.slug !== slug
  );

  storage.set(RECENTLY_PLAYED_KEY, next);
  notifyRecentlyPlayedChange();

  return next;
}

export function clearRecentlyPlayed(): void {
  storage.remove(RECENTLY_PLAYED_KEY);
  notifyRecentlyPlayedChange();
}

export function subscribeRecentlyPlayed(
  callback: () => void
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const handleStorage = (event: StorageEvent) => {
    if (
      event.key === null ||
      event.key === "gaming-platform:v1:recently-played"
    ) {
      callback();
    }
  };

  window.addEventListener(
    RECENTLY_PLAYED_CHANGE_EVENT,
    callback
  );
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(
      RECENTLY_PLAYED_CHANGE_EVENT,
      callback
    );
    window.removeEventListener("storage", handleStorage);
  };
}

export function getRecentlyPlayedSnapshot(): string {
  return JSON.stringify(getRecentlyPlayed());
}
