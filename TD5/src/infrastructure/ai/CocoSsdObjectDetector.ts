import type {
  DetectedObject as CocoPrediction,
  ObjectDetection,
} from "@tensorflow-models/coco-ssd";
import type { DetectedObject, FrameDetections } from "../../domain/detection/DetectedObject";
import type { ObjectDetector } from "../../ports/ObjectDetector";
import { ModelLoadError } from "../../shared/errors/ModelLoadError";

const MAX_DETECTIONS = 10;
const MODEL_MIN_SCORE = 0.4;
const HAVE_CURRENT_DATA = 2;

async function loadCocoSsd(): Promise<ObjectDetection> {
  const [tf, cocoSsd] = await Promise.all([
    import("@tensorflow/tfjs"),
    import("@tensorflow-models/coco-ssd"),
  ]);
  await tf.setBackend("webgl");
  await tf.ready();
  return cocoSsd.load({ base: "lite_mobilenet_v2" });
}

function toDetectedObject(prediction: CocoPrediction): DetectedObject {
  const [x, y, width, height] = prediction.bbox;
  return { label: prediction.class, score: prediction.score, box: { x, y, width, height } };
}

export class CocoSsdObjectDetector implements ObjectDetector {
  private models: ObjectDetection[] = [];

  constructor(private readonly video: HTMLVideoElement) {}

  async load(): Promise<void> {
    if (this.models.length > 0) return;
    try {
      this.models = [await loadCocoSsd()];
    } catch (error) {
      throw ModelLoadError.objectDetection(error);
    }
  }

  async detect(): Promise<FrameDetections> {
    const frame = { widthPixels: this.video.videoWidth, heightPixels: this.video.videoHeight };
    const [model] = this.models;
    if (!model || this.video.readyState < HAVE_CURRENT_DATA) return { frame, objects: [] };
    const predictions = await model.detect(this.video, MAX_DETECTIONS, MODEL_MIN_SCORE);
    return { frame, objects: predictions.map(toDetectedObject) };
  }

  dispose(): void {
    this.models.forEach((model) => model.dispose());
    this.models = [];
  }
}
