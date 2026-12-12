export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;

  soundVolume: number;
  musicVolume: number;
}

export const DEFAULT_GAME_SETTINGS: Readonly<GameSettings> = {
  soundEnabled: true,
  musicEnabled: true,

  soundVolume: 0.8,
  musicVolume: 0.5,
};