import { normalizeDegrees } from "../angles/angleMath";
import { cardinalFromDegrees } from "../angles/CardinalDirection";
import type { Heading } from "../angles/Heading";
import type { BoundingBox, DetectedObject, LocatedObject } from "./DetectedObject";

export interface FrameGeometry {
  readonly widthPixels: number;
  readonly horizontalFovDegrees: number;
}

export function directionOf(box: BoundingBox, frame: FrameGeometry, heading: Heading): number {
  const centerRatio = (box.x + box.width / 2) / frame.widthPixels;
  return normalizeDegrees(heading.degrees + (centerRatio - 0.5) * frame.horizontalFovDegrees);
}

export function locateObject(
  object: DetectedObject,
  frame: FrameGeometry,
  heading: Heading,
): LocatedObject {
  const bearingDegrees = directionOf(object.box, frame, heading);
  return {
    label: object.label,
    score: object.score,
    bearingDegrees,
    cardinal: cardinalFromDegrees(bearingDegrees),
  };
}
