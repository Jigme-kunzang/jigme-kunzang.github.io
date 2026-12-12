export type HeadingAccuracy =
  { readonly status: "unknown" } | { readonly status: "known"; readonly degrees: number };

export const UNKNOWN_ACCURACY: HeadingAccuracy = { status: "unknown" };

export function knownAccuracy(degrees: number): HeadingAccuracy {
  return { status: "known", degrees };
}

export function accuracyFromSensor(sensorDegrees: number): HeadingAccuracy {
  return Number.isFinite(sensorDegrees) && sensorDegrees >= 0
    ? knownAccuracy(sensorDegrees)
    : UNKNOWN_ACCURACY;
}
