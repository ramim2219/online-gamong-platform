// The desert is earned by score: from 3,000 to 4,500 points, then again every 8,000.
const EVERY = 8000;
const FROM = 3000;
const TO = 4500;
// The sand starts and ends this far ahead, hidden in the haze.
const AHEAD = 300;

// The stretch of road (distance from the start of a game) that is desert.
export class Desert {
  private from = Infinity;
  private to = Infinity;

  reset(): void {
    this.from = this.to = Infinity;
  }

  // clearAfter: road distance where a bridge in view ends.
  update(score: number, distance: number, clearAfter: number): void {
    const p = score % EVERY;
    const wanted = p >= FROM && p < TO;
    const open = this.from < Infinity && this.to === Infinity;
    if (wanted && !open) {
      this.from = Math.max(distance + AHEAD, clearAfter);
      this.to = Infinity;
    } else if (!wanted && open) {
      this.to = Math.max(distance + AHEAD, this.from);
    }
  }

  // True when the point is inside the desert, or within `margin` of it.
  has(at: number, margin = 0): boolean {
    return at + margin >= this.from && at - margin < this.to;
  }

  // True while some desert is still at or beyond this point.
  reaches(at: number): boolean {
    return this.to > at && this.from < Infinity;
  }
}
