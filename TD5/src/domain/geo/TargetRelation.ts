import { normalizeDegrees, shortestAngularDifference } from "../angles/angleMath";
import { cardinalFromDegrees, type CardinalDirection } from "../angles/CardinalDirection";
import type { Heading } from "../angles/Heading";
import type { Distance } from "./Distance";
import { haversineDistance, initialBearing } from "./geodesy";
import type { GeoPosition } from "./GeoPosition";

export class TargetRelation {
  private constructor(
    readonly bearingDegrees: number,
    readonly distance: Distance,
  ) {}

  static of(bearingDegrees: number, distance: Distance): TargetRelation {
    return new TargetRelation(normalizeDegrees(bearingDegrees), distance);
  }

  static between(from: GeoPosition, to: GeoPosition): TargetRelation {
    return new TargetRelation(initialBearing(from, to), haversineDistance(from, to));
  }

  relativeTo(heading: Heading): number {
    return shortestAngularDifference(heading.degrees, this.bearingDegrees);
  }

  bearingCardinal(): CardinalDirection {
    return cardinalFromDegrees(this.bearingDegrees);
  }
}
