import type { HandLandmark } from "../../src/domain/gestures/Gesture";
import type { HandLandmarkSource } from "../../src/ports/HandLandmarkSource";

export class FakeHandLandmarkSource implements HandLandmarkSource {
  private landmarks: readonly HandLandmark[] = [];
  private holding = false;
  private readonly pendingResolvers: ((landmarks: readonly HandLandmark[]) => void)[] = [];
  private loadBehavior: () => Promise<void> = () => Promise.resolve();
  private detectBehavior: () => Promise<void> = () => Promise.resolve();
  private detectCount = 0;
  private loaded = false;

  showHand(landmarks: readonly HandLandmark[]): void {
    this.landmarks = landmarks;
  }

  holdResponses(): void {
    this.holding = true;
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

  async detectHand(): Promise<readonly HandLandmark[]> {
    this.detectCount += 1;
    await this.detectBehavior();
    if (!this.holding) return this.landmarks;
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
