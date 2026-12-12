import { Vector3 } from "three";
import { toRadians } from "../../domain/angles/angleMath";

export function pointAtBearing(bearingDegrees: number, radius: number, height = 0): Vector3 {
  const angle = toRadians(bearingDegrees);
  return new Vector3(radius * Math.sin(angle), height, -radius * Math.cos(angle));
}
