import { normalizeDegrees, toDegrees, toRadians } from "../angles/angleMath";

export interface CircularLowPassFilterOptions {
  readonly smoothing: number;
}

export class CircularLowPassFilter {
  private sine = 0;
  private cosine = 0;

  constructor(private readonly options: CircularLowPassFilterOptions) {
    const { smoothing } = options;
    if (!(smoothing >= 0 && smoothing < 1)) {
      throw new RangeError(`Lissage invalide (${smoothing}) : il doit être dans [0, 1[.`);
    }
  }

  push(degrees: number): void {
    const angle = toRadians(degrees);
    const newSampleWeight = 1 - this.options.smoothing;
    this.sine += newSampleWeight * (Math.sin(angle) - this.sine);
    this.cosine += newSampleWeight * (Math.cos(angle) - this.cosine);
  }

  value(): number {
    return normalizeDegrees(toDegrees(Math.atan2(this.sine, this.cosine)));
  }

  reset(): void {
    this.sine = 0;
    this.cosine = 0;
  }
}
