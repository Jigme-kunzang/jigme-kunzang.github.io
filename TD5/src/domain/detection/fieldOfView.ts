import { toDegrees, toRadians } from "../angles/angleMath";
import type { FrameSize } from "./DetectedObject";

export function horizontalFovOf(frame: FrameSize, longSideFovDegrees: number): number {
  const longSidePixels = Math.max(frame.widthPixels, frame.heightPixels);
  const halfLongSideTangent = Math.tan(toRadians(longSideFovDegrees / 2));
  const widthRatio = frame.widthPixels / longSidePixels;
  return 2 * toDegrees(Math.atan(halfLongSideTangent * widthRatio));
}
