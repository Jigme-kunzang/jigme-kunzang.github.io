import { normalizeDegrees } from "./angleMath";
import { cardinalFromDegrees, type CardinalDirection } from "./CardinalDirection";
import type { HeadingAccuracy } from "./HeadingAccuracy";

export type NorthReference = "magnetic" | "true";

export class Heading {
  private constructor(
    readonly degrees: number,
    readonly accuracy: HeadingAccuracy,
    readonly reference: NorthReference,
  ) {}

  static magnetic(degrees: number, accuracy: HeadingAccuracy): Heading {
    return new Heading(normalizeDegrees(degrees), accuracy, "magnetic");
  }

  toTrueNorth(declinationDegrees: number): Heading {
    return new Heading(normalizeDegrees(this.degrees + declinationDegrees), this.accuracy, "true");
  }

  cardinal(): CardinalDirection {
    return cardinalFromDegrees(this.degrees);
  }

  roundedDegrees(): number {
    return normalizeDegrees(Math.round(this.degrees));
  }
}
