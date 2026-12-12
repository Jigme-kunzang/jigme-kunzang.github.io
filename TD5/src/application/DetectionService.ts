import type { Heading } from "../domain/angles/Heading";
import type { FrameDetections } from "../domain/detection/DetectedObject";
import { locateObject } from "../domain/detection/directionFromBoundingBox";
import { horizontalFovOf } from "../domain/detection/fieldOfView";
import type { ObjectDetector } from "../ports/ObjectDetector";
import type { ScheduledTask, Scheduler } from "../ports/Scheduler";
import type { AppStateStore } from "./AppStateStore";
import { reportError } from "./reportError";
import type { Startable } from "./Startable";

export interface DetectionSettings {
  readonly intervalMs: number;
  readonly cameraLongSideFovDegrees: number;
  readonly minimumScore: number;
}

export interface DetectionServiceDeps {
  readonly detector: ObjectDetector;
  readonly store: AppStateStore;
  readonly scheduler: Scheduler;
  readonly settings: DetectionSettings;
}

export class DetectionService implements Startable {
  private inferenceInProgress = false;
  private scheduledTasks: ScheduledTask[] = [];

  constructor(private readonly deps: DetectionServiceDeps) {}

  async start(): Promise<void> {
    const { detector, scheduler, settings } = this.deps;
    await detector.load();
    this.cancelSchedule();
    this.scheduledTasks = [scheduler.repeat(() => void this.detectOnce(), settings.intervalMs)];
  }

  stop(): void {
    this.cancelSchedule();
    this.deps.detector.dispose();
    this.deps.store.update({ detections: [] });
  }

  async detectOnce(): Promise<void> {
    const { heading, paused } = this.deps.store.getState();
    if (this.inferenceInProgress || paused || heading.status !== "ready") return;
    this.inferenceInProgress = true;
    try {
      this.publish(await this.deps.detector.detect(), heading.heading);
    } catch (error) {
      this.cancelSchedule();
      reportError(this.deps.store, error);
    } finally {
      this.inferenceInProgress = false;
    }
  }

  private publish({ frame, objects }: FrameDetections, heading: Heading): void {
    const { settings, store } = this.deps;
    const horizontalFovDegrees = horizontalFovOf(frame, settings.cameraLongSideFovDegrees);
    const geometry = { widthPixels: frame.widthPixels, horizontalFovDegrees };
    const detections = objects
      .filter((object) => object.score >= settings.minimumScore)
      .map((object) => locateObject(object, geometry, heading));
    store.update({ detections });
  }

  private cancelSchedule(): void {
    this.scheduledTasks.forEach((task) => task.cancel());
    this.scheduledTasks = [];
  }
}
