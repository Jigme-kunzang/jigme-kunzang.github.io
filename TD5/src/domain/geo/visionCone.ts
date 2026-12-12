import { destinationPoint } from "./geodesy";
import type { GeoPosition } from "./GeoPosition";

const ARC_SEGMENTS = 6;

export interface ConeShape {
  readonly halfAngleDegrees: number;
  readonly rangeMeters: number;
}

export function visionCone(
  origin: GeoPosition,
  headingDegrees: number,
  shape: ConeShape,
): GeoPosition[] {
  const firstBearing = headingDegrees - shape.halfAngleDegrees;
  const step = (2 * shape.halfAngleDegrees) / ARC_SEGMENTS;
  const arc = Array.from({ length: ARC_SEGMENTS + 1 }, (_, index) =>
    destinationPoint(origin, {
      bearingDegrees: firstBearing + index * step,
      meters: shape.rangeMeters,
    }),
  );
  return [origin, ...arc];
}
