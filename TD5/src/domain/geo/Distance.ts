const METERS_PER_KILOMETER = 1000;

export class Distance {
  private constructor(readonly meters: number) {}

  static ofMeters(meters: number): Distance {
    if (!(meters >= 0)) {
      throw new RangeError(`Distance invalide (${meters} m) : elle doit être positive ou nulle.`);
    }
    return new Distance(meters);
  }

  toDisplayText(): string {
    const roundedMeters = Math.round(this.meters);
    if (roundedMeters < METERS_PER_KILOMETER) return `${roundedMeters} m`;
    const kilometers = (this.meters / METERS_PER_KILOMETER).toFixed(1);
    return `${kilometers.replace(".", ",")} km`;
  }
}
