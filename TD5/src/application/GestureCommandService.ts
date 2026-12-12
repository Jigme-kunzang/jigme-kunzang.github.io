import type { Gesture } from "../domain/gestures/Gesture";
import type { GestureClassifier } from "../domain/gestures/GestureClassifier";
import type { GestureStabilizer } from "../domain/gestures/GestureStabilizer";
import type { HandLandmarkSource } from "../ports/HandLandmarkSource";
import type { ScheduledTask, Scheduler } from "../ports/Scheduler";
import type { AppStateStore } from "./AppStateStore";
import type { Command } from "./commands/Command";
import { reportError } from "./reportError";
import type { Startable } from "./Startable";

export interface GestureCommandServiceDeps {
  readonly source: HandLandmarkSource;
  readonly classifier: GestureClassifier;
  readonly stabilizer: GestureStabilizer;
  readonly commands: ReadonlyMap<Gesture, Command>;
  readonly scheduler: Scheduler;
  readonly store: AppStateStore;
  readonly intervalMs: number;
}

export class GestureCommandService implements Startable {
  private inferenceInProgress = false;
  private scheduledTasks: ScheduledTask[] = [];

  constructor(private readonly deps: GestureCommandServiceDeps) {}

  async start(): Promise<void> {
    const { source, scheduler, intervalMs } = this.deps;
    await source.load();
    this.cancelSchedule();
    this.scheduledTasks = [scheduler.repeat(() => void this.recognizeOnce(), intervalMs)];
  }

  stop(): void {
    this.cancelSchedule();
    this.deps.source.dispose();
    this.deps.stabilizer.reset();
    this.deps.store.update({ gesture: "none" });
  }

  async recognizeOnce(): Promise<void> {
    if (this.inferenceInProgress) return;
    this.inferenceInProgress = true;
    try {
      const landmarks = await this.deps.source.detectHand();
      this.handle(this.deps.classifier.classify(landmarks));
    } catch (error) {
      this.cancelSchedule();
      reportError(this.deps.store, error);
    } finally {
      this.inferenceInProgress = false;
    }
  }

  private handle(gesture: Gesture): void {
    const { stabilizer, store, commands } = this.deps;
    stabilizer.push(gesture);
    const stableGesture = stabilizer.stableGesture();
    if (stableGesture === store.getState().gesture) return;
    store.update({ gesture: stableGesture });
    commands.get(stableGesture)?.execute();
  }

  private cancelSchedule(): void {
    this.scheduledTasks.forEach((task) => task.cancel());
    this.scheduledTasks = [];
  }
}
