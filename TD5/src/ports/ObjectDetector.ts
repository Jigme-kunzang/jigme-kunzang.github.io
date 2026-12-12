import type { FrameDetections } from "../domain/detection/DetectedObject";

/**
 * AI model that finds objects in the current camera frame.
 *
 * @example
 * await detector.load();
 * const { frame, objects } = await detector.detect(); // objects is [] when nothing is found
 */
export interface ObjectDetector {
  /**
   * Loads the model once; later calls do nothing.
   * @throws ModelLoadError when the model cannot be downloaded or initialised.
   */
  load(): Promise<void>;
  /** Analyses the current frame; never returns null, `objects` is empty when nothing is found. */
  detect(): Promise<FrameDetections>;
  /** Releases the model memory (GPU textures, weights). */
  dispose(): void;
}
