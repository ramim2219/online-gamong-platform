export interface CoinData {
  x: number;
  z: number;
  collected: boolean;
}

export interface RollingBallState {
  score: number;
  remainingTime: number;
  gameOver: boolean;
  paused: boolean;
}