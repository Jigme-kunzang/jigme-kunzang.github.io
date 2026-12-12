import type { FrameDetections } from "../../src/domain/detection/DetectedObject";
import type { ObjectDetector } from "../../src/ports/ObjectDetector";

const NOTHING_DETECTED: FrameDetections = {
  frame: { widthPixels: 600, heightPixels: 800 },
  objects: [],
};

export class FakeObjectDetector implements ObjectDetector {
  private response = NOTHING_DETECTED;
  private holding = false;
  private readonly pendingResolvers: ((detections: FrameDetections) => void)[] = [];
  private loadBehavior: () => Promise<void> = () => Promise.resolve();
  private detectBehavior: () => Promise<void> = () => Promise.resolve();
  private detectCount = 0;
  private loaded = false;

  respondWith(detections: FrameDetections): void {
    this.response = detections;
  }

  holdResponses(): void {
    this.holding = true;
  }

  releasePending(): void {
    this.pendingResolvers.splice(0).forEach((resolve) => resolve(this.response));
  }

  failOnLoadWith(error: Error): void {
    this.loadBehavior = () => Promise.reject(error);
  }

  failOnDetectWith(error: Error): void {
    this.detectBehavior = () => Promise.reject(error);
  }

  async load(): Promise<void> {
    await this.loadBehavior();
    this.loaded = true;
  }

  async detect(): Promise<FrameDetections> {
    this.detectCount += 1;
    await this.detectBehavior();
    if (!this.holding) return this.response;
    return new Promise((resolve) => this.pendingResolvers.push(resolve));
  }

  dispose(): void {
    this.loaded = false;
  }

  detectCalls(): number {
    return this.detectCount;
  }

  isLoaded(): boolean {
    return this.loaded;
  }
}
