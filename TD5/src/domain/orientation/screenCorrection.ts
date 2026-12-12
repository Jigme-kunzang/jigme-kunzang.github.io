import { normalizeDegrees } from "../angles/angleMath";

export function headingFromAlpha(alphaDegrees: number): number {
  return normalizeDegrees(360 - alphaDegrees);
}

export function compensateScreenAngle(headingDegrees: number, screenAngleDegrees: number): number {
  return normalizeDegrees(headingDegrees + screenAngleDegrees);
}
