import type { Ml5HandPose } from "ml5";
import type { HandLandmark } from "../../domain/gestures/Gesture";
import type { HandLandmarkSource } from "../../ports/HandLandmarkSource";
import { ModelLoadError } from "../../shared/errors/ModelLoadError";

const HAVE_CURRENT_DATA = 2;

async function loadHandPose(): Promise<Ml5HandPose> {
  const { default: ml5 } = await import("ml5");
  const handPose = ml5.handPose({ maxHands: 1, modelType: "lite", runtime: "tfjs" });
  await handPose.ready;
  return handPose;
}

export class Ml5HandLandmarkSource implements HandLandmarkSource {
  private models: Ml5HandPose[] = [];

  constructor(private readonly video: HTMLVideoElement) {}

  async load(): Promise<void> {
    if (this.models.length > 0) return;
    try {
      this.models = [await loadHandPose()];
    } catch (error) {
      throw ModelLoadError.handPose(error);
    }
  }

  async detectHand(): Promise<readonly HandLandmark[]> {
    const [model] = this.models;
    if (!model || this.video.readyState < HAVE_CURRENT_DATA) return [];
    const [hand] = await model.detect(this.video);
    return hand ? hand.keypoints.map(({ x, y }) => ({ x, y })) : [];
  }

  dispose(): void {
    this.models.forEach((model) => model.model?.dispose());
    this.models = [];
  }
}
