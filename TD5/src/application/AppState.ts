import type { Heading } from "../domain/angles/Heading";
import type { CalibrationStatus } from "../domain/calibration/calibrationStatus";
import type { LocatedObject } from "../domain/detection/DetectedObject";
import type { GeoPosition } from "../domain/geo/GeoPosition";
import type { Gesture } from "../domain/gestures/Gesture";
import type { NavigationTarget } from "../domain/geo/NavigationTarget";
import type { TargetRelation } from "../domain/geo/TargetRelation";
import type { Tilt } from "../domain/orientation/Tilt";

export type AppPhase = "idle" | "starting" | "running" | "failed";

export type HeadingState =
  | { readonly status: "waiting" }
  | { readonly status: "ready"; readonly heading: Heading; readonly tilt: Tilt };

export type PositionState =
  { readonly status: "waiting" } | { readonly status: "ready"; readonly position: GeoPosition };

export type NavigationState =
  | { readonly status: "no-target" }
  | { readonly status: "awaiting-position"; readonly target: NavigationTarget }
  | {
      readonly status: "guiding";
      readonly target: NavigationTarget;
      readonly relation: TargetRelation;
    }
  | { readonly status: "bearing-locked"; readonly bearingDegrees: number };

export type VoiceState =
  | { readonly status: "idle" }
  | { readonly status: "listening" }
  | { readonly status: "answered"; readonly reply: string };

export interface AppState {
  readonly phase: AppPhase;
  readonly heading: HeadingState;
  readonly position: PositionState;
  readonly navigation: NavigationState;
  readonly detections: readonly LocatedObject[];
  readonly paused: boolean;
  readonly gesture: Gesture;
  readonly calibration: CalibrationStatus;
  readonly voice: VoiceState;
  readonly notices: readonly string[];
}

export const INITIAL_APP_STATE: AppState = {
  phase: "idle",
  heading: { status: "waiting" },
  position: { status: "waiting" },
  navigation: { status: "no-target" },
  detections: [],
  paused: false,
  gesture: "none",
  calibration: "ok",
  voice: { status: "idle" },
  notices: [],
};
