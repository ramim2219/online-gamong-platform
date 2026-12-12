import type { SettingsManager } from "./SettingsManager";
import type { EventManager } from "./EventManager";

interface SoundAsset {
  src: string;
  volume: number;
}

interface ActiveSound {
  volume: number;
  cleanup: () => void;
}

export class AudioManager {
  private sounds = new Map<string, SoundAsset>();

  private activeSounds =
    new Map<HTMLAudioElement, ActiveSound>();

  private music: HTMLAudioElement | null = null;

  private musicVolume = 1;

  private suspended = true;

  private destroyed = false;

  private readonly unsubscribe: () => void;

  constructor(
    private readonly settings: SettingsManager,
    events: EventManager
  ) {
    this.unsubscribe = events.on(
      "settings-change",
      () => this.applySettings()
    );
  }

  private clamp(value: number): number {
    return Number.isFinite(value)
      ? Math.max(0, Math.min(1, value))
      : 1;
  }

  private releaseAudio(
    audio: HTMLAudioElement
  ): void {
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }

  registerSound(
    name: string,
    src: string,
    volume = 1
  ): void {
    if (this.destroyed) {
      return;
    }

    this.sounds.set(name, {
      src,
      volume: this.clamp(volume),
    });
  }

  async playSound(name: string): Promise<void> {
    const asset = this.sounds.get(name);
    const settings = this.settings.current;

    if (
      this.destroyed ||
      this.suspended ||
      !asset ||
      !settings.soundEnabled ||
      typeof Audio === "undefined"
    ) {
      return;
    }

    const audio = new Audio(asset.src);

    audio.volume =
      asset.volume * settings.soundVolume;

    const cleanup = () => {
      if (!this.activeSounds.has(audio)) {
        return;
      }

      this.activeSounds.delete(audio);

      audio.removeEventListener("ended", cleanup);
      audio.removeEventListener("error", cleanup);

      this.releaseAudio(audio);
    };

    this.activeSounds.set(audio, {
      volume: asset.volume,
      cleanup,
    });

    audio.addEventListener("ended", cleanup);
    audio.addEventListener("error", cleanup);

    try {
      await audio.play();
    } catch {
      cleanup();
    }
  }

  async playMusic(
    src: string,
    volume = 1
  ): Promise<void> {
    if (
      this.destroyed ||
      typeof Audio === "undefined"
    ) {
      return;
    }

    this.stopMusic();

    const music = new Audio(src);

    this.music = music;

    music.loop = true;

    this.musicVolume = this.clamp(volume);

    music.volume =
      this.musicVolume *
      this.settings.current.musicVolume;

    if (
      this.suspended ||
      !this.settings.current.musicEnabled
    ) {
      return;
    }

    try {
      await music.play();
    } catch {
      // Browser autoplay restrictions.
    }
  }

  private applySettings(): void {
    if (this.destroyed) {
      return;
    }

    const settings = this.settings.current;

    for (const [audio, sound] of this.activeSounds) {
      audio.volume =
        sound.volume * settings.soundVolume;

      if (!settings.soundEnabled) {
        sound.cleanup();
      }
    }

    if (this.music) {
      this.music.volume =
        this.musicVolume * settings.musicVolume;

      if (
        !settings.musicEnabled ||
        this.suspended
      ) {
        this.music.pause();
      } else if (this.music.paused) {
        void this.music.play().catch(() => {});
      }
    }
  }

  pause(): void {
    this.suspended = true;

    this.music?.pause();

    for (const sound of this.activeSounds.values()) {
      sound.cleanup();
    }
  }

  resume(): void {
    if (this.destroyed) {
      return;
    }

    this.suspended = false;

    this.applySettings();
  }

  stopMusic(): void {
    const music = this.music;

    this.music = null;

    if (music) {
      this.releaseAudio(music);
    }
  }

  destroy(): void {
    if (this.destroyed) {
      return;
    }

    this.destroyed = true;

    this.pause();

    this.stopMusic();

    this.sounds.clear();

    this.unsubscribe();
  }
}