import type { Gesture, HandLandmark } from "./Gesture";

type FingerState = "extended" | "folded" | "missing";

interface FingerJoints {
  readonly middleJoint: number;
  readonly tip: number;
}

const LANDMARK_COUNT = 21;
const WRIST = 0;
const EXTENSION_RATIO = 1.15;
const LONG_FINGERS: readonly FingerJoints[] = [
  { middleJoint: 6, tip: 8 },
  { middleJoint: 10, tip: 12 },
  { middleJoint: 14, tip: 16 },
  { middleJoint: 18, tip: 20 },
];

const GESTURES_BY_FINGER_STATES: ReadonlyMap<string, Gesture> = new Map([
  ["extended,extended,extended,extended", "open-hand"],
  ["folded,folded,folded,folded", "fist"],
  ["extended,folded,folded,folded", "index-up"],
]);

function distanceBetween(a: HandLandmark, b: HandLandmark): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function fingerState(landmarks: readonly HandLandmark[], finger: FingerJoints): FingerState {
  const wrist = landmarks[WRIST];
  const middleJoint = landmarks[finger.middleJoint];
  const tip = landmarks[finger.tip];
  if (!wrist || !middleJoint || !tip) return "missing";
  const tipReach = distanceBetween(wrist, tip);
  return tipReach > distanceBetween(wrist, middleJoint) * EXTENSION_RATIO ? "extended" : "folded";
}

export class GestureClassifier {
  classify(landmarks: readonly HandLandmark[]): Gesture {
    if (landmarks.length !== LANDMARK_COUNT) return "none";
    const states = LONG_FINGERS.map((finger) => fingerState(landmarks, finger)).join(",");
    return GESTURES_BY_FINGER_STATES.get(states) ?? "none";
  }
}
