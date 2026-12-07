export interface Point2D {
  x: number;
  y: number;
}

export interface TouchGuardConfig {
  pinchCooldownMs?: number;
  snapRadiusPx?: number;
}

/**
 * Prevents multi-touch pinch-zoom gestures from dropping stray polygon vertices,
 * snaps fat-finger taps to nearby existing vertices, and supports undo/cancel.
 */
export class TouchDrawController {
  private lastMultiTouchMs = 0;
  private readonly pinchCooldownMs: number;
  private readonly snapRadiusPx: number;

  constructor(config: TouchGuardConfig = {}) {
    this.pinchCooldownMs = config.pinchCooldownMs ?? 320;
    this.snapRadiusPx = config.snapRadiusPx ?? 18;
  }

  onTouchStart(touchCount: number, nowMs = Date.now()): void {
    if (touchCount >= 2) {
      this.lastMultiTouchMs = nowMs;
    }
  }

  onTouchMove(touchCount: number, nowMs = Date.now()): void {
    if (touchCount >= 2) {
      this.lastMultiTouchMs = nowMs;
    }
  }

  canAddVertex(touchCount: number, nowMs = Date.now()): boolean {
    if (touchCount >= 2) {
      this.lastMultiTouchMs = nowMs;
      return false;
    }
    return nowMs - this.lastMultiTouchMs > this.pinchCooldownMs;
  }

  snapVertex(candidate: Point2D, existing: Point2D[]): { point: Point2D; snapped: boolean } {
    for (const pt of existing) {
      const dist = Math.hypot(candidate.x - pt.x, candidate.y - pt.y);
      if (dist <= this.snapRadiusPx) {
        return { point: { x: pt.x, y: pt.y }, snapped: true };
      }
    }
    return { point: { ...candidate }, snapped: false };
  }

  undoLastVertex<T>(vertices: T[]): T[] {
    return vertices.slice(0, -1);
  }
}