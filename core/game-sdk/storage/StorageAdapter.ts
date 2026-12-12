export class StorageAdapter {
  private readonly memory =
    new Map<string, string | null>();

  constructor(
    private readonly namespace = "gaming-platform:v1"
  ) {}

  private getKey(key: string): string {
    return `${this.namespace}:${key}`;
  }

  get<T>(key: string, fallback: T): T {
    const storageKey = this.getKey(key);

    try {
      if (this.memory.has(storageKey)) {
        const value = this.memory.get(storageKey);

        return value == null
          ? fallback
          : (JSON.parse(value) as T);
      }

      if (typeof window === "undefined") {
        return fallback;
      }

      const value =
        window.localStorage.getItem(storageKey);

      return value === null
        ? fallback
        : (JSON.parse(value) as T);
    } catch {
      return fallback;
    }
  }

  set<T>(key: string, value: T): boolean {
    const storageKey = this.getKey(key);

    let serialized: string | undefined;

    try {
      serialized = JSON.stringify(value);
    } catch {
      return false;
    }

    if (serialized === undefined) {
      return false;
    }

    try {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          storageKey,
          serialized
        );

        this.memory.delete(storageKey);

        return true;
      }
    } catch {
      // Use temporary memory storage.
    }

    this.memory.set(storageKey, serialized);

    return false;
  }

  remove(key: string): boolean {
    const storageKey = this.getKey(key);

    try {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem(storageKey);

        this.memory.delete(storageKey);

        return true;
      }
    } catch {
      // Preserve deletion in temporary memory.
    }

    this.memory.set(storageKey, null);

    return false;
  }
}