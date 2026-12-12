import type {
  GameEventMap,
  GameEventName,
  GameEventListener,
} from "../types/event.types";

type StoredListener = (payload: unknown) => void;

export class EventManager {
  private listeners = new Map<
    GameEventName,
    Set<StoredListener>
  >();

  on<K extends GameEventName>(
    event: K,
    listener: GameEventListener<K>
  ): () => void {
    const wrapped: StoredListener = (payload) => {
      listener(payload as GameEventMap[K]);
    };

    let eventListeners = this.listeners.get(event);

    if (!eventListeners) {
      eventListeners = new Set();

      this.listeners.set(event, eventListeners);
    }

    eventListeners.add(wrapped);

    return () => {
      const currentListeners = this.listeners.get(event);

      currentListeners?.delete(wrapped);

      if (currentListeners?.size === 0) {
        this.listeners.delete(event);
      }
    };
  }

  once<K extends GameEventName>(
    event: K,
    listener: GameEventListener<K>
  ): () => void {
    const unsubscribe = this.on(event, (payload) => {
      unsubscribe();
      listener(payload);
    });

    return unsubscribe;
  }

  emit<K extends GameEventName>(
    event: K,
    payload: GameEventMap[K]
  ): void {
    const eventListeners = this.listeners.get(event);

    if (!eventListeners) {
      return;
    }

    for (const listener of [...eventListeners]) {
      if (
        this.listeners.get(event) !== eventListeners ||
        !eventListeners.has(listener)
      ) {
        continue;
      }

      try {
        listener(payload);
      } catch (error) {
        console.error(
          `[GameSDK] Event listener failed: ${event}`,
          error
        );
      }
    }
  }

  clear(): void {
    for (const listeners of this.listeners.values()) {
      listeners.clear();
    }

    this.listeners.clear();
  }
}