import type { Gesture } from "./Gesture";

export interface GestureStabilizerOptions {
  readonly requiredFrames: number;
}

export class GestureStabilizer {
  private candidate: Gesture = "none";
  private consecutiveFrames = 0;
  private stable: Gesture = "none";

  constructor(private readonly options: GestureStabilizerOptions) {
    if (!(Number.isInteger(options.requiredFrames) && options.requiredFrames >= 1)) {
      throw new RangeError(
        `Nombre d'images invalide (${options.requiredFrames}) : il faut un entier supérieur ou égal à 1.`,
      );
    }
  }

  push(gesture: Gesture): void {
    this.consecutiveFrames = gesture === this.candidate ? this.consecutiveFrames + 1 : 1;
    this.candidate = gesture;
    if (this.consecutiveFrames >= this.options.requiredFrames) this.stable = gesture;
  }

  stableGesture(): Gesture {
    return this.stable;
  }

  reset(): void {
    this.candidate = "none";
    this.consecutiveFrames = 0;
    this.stable = "none";
  }
}
