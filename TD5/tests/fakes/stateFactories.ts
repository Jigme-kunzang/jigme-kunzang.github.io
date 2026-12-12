import type { AppState, HeadingState } from "../../src/application/AppState";
import { Heading } from "../../src/domain/angles/Heading";
import { UNKNOWN_ACCURACY } from "../../src/domain/angles/HeadingAccuracy";

export function readyHeadingState(degrees: number): HeadingState {
  return {
    status: "ready",
    heading: Heading.magnetic(degrees, UNKNOWN_ACCURACY),
    tilt: { pitchDegrees: 0, rollDegrees: 0 },
  };
}

export function headingDegreesOf(state: AppState): number {
  if (state.heading.status !== "ready") {
    throw new Error("Le cap n'est pas encore publié dans le store.");
  }
  return state.heading.heading.degrees;
}
