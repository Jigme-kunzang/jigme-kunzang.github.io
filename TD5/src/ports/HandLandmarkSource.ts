import type { HandLandmark } from "../domain/gestures/Gesture";

/**
 * AI model that finds the 21 key points of one hand in the current camera frame.
 *
 * @example
 * await source.load();
 * const landmarks = await source.detectHand(); // [] when no hand is visible
 */
export interface HandLandmarkSource {
  /**
   * Loads the model once; later calls do nothing.
   * @throws ModelLoadError when the model cannot be downloaded or initialised.
   */
  load(): Promise<void>;
  /** Returns the 21 points (wrist first) of the first hand seen, or [] when there is none. */
  detectHand(): Promise<readonly HandLandmark[]>;
  /** Releases the model memory. */
  dispose(): void;
}
