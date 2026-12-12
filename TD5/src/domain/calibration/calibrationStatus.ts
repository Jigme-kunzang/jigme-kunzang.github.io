import type { HeadingAccuracy } from "../angles/HeadingAccuracy";

export type CalibrationStatus = "ok" | "needed" | "requested" | "dismissed";

function isPoor(accuracy: HeadingAccuracy, thresholdDegrees: number): boolean {
  return accuracy.status === "known" && accuracy.degrees > thresholdDegrees;
}

export function nextCalibrationStatus(
  current: CalibrationStatus,
  accuracy: HeadingAccuracy,
  thresholdDegrees: number,
): CalibrationStatus {
  if (current === "requested") return current;
  if (!isPoor(accuracy, thresholdDegrees)) return "ok";
  return current === "dismissed" ? current : "needed";
}
