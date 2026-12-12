const FULL_TURN_DEGREES = 360;
const HALF_TURN_DEGREES = 180;

export function normalizeDegrees(degrees: number): number {
  return ((degrees % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;
}

export function shortestAngularDifference(from: number, to: number): number {
  const clockwise = normalizeDegrees(to - from);
  return clockwise > HALF_TURN_DEGREES ? clockwise - FULL_TURN_DEGREES : clockwise;
}

export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / HALF_TURN_DEGREES;
}

export function toDegrees(radians: number): number {
  return (radians * HALF_TURN_DEGREES) / Math.PI;
}
