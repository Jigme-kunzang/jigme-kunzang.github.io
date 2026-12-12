import type { AppState } from "../../application/AppState";
import type { Gesture } from "../../domain/gestures/Gesture";

const GESTURE_LABELS: Readonly<Record<Gesture, string>> = {
  "open-hand": "✋ main ouverte",
  fist: "✊ poing",
  "index-up": "☝️ index levé",
  none: "",
};

const PAUSED_TEXT = "⏸ En pause · montrez la main ouverte pour reprendre";
const GESTURE_HELP = "✋ pause · ✊ verrouiller devant · ☝️ recalibrer";

export function gestureStatusText({ paused, gesture }: AppState): string {
  if (paused) return PAUSED_TEXT;
  return gesture === "none" ? GESTURE_HELP : `Geste reconnu : ${GESTURE_LABELS[gesture]}`;
}
