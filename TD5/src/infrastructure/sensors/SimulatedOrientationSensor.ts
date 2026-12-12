import { accuracyFromSensor } from "../../domain/angles/HeadingAccuracy";
import type {
  OrientationReading,
  OrientationSensor,
  ReadingListener,
} from "../../ports/OrientationSensor";

export interface SimulatedOrientation {
  readonly heading: number;
  readonly beta: number;
  readonly gamma: number;
  readonly accuracy: number;
}

export const INITIAL_SIMULATED_ORIENTATION: SimulatedOrientation = {
  heading: 0,
  beta: 75,
  gamma: 0,
  accuracy: 10,
};

export class SimulatedOrientationSensor implements OrientationSensor {
  private readonly listeners: ReadingListener[] = [];
  private orientation = INITIAL_SIMULATED_ORIENTATION;
  private timerId = 0;

  constructor(private readonly intervalMs: number) {}

  start(): Promise<void> {
    this.stop();
    this.timerId = window.setInterval(() => this.emitCurrentReading(), this.intervalMs);
    return Promise.resolve();
  }

  stop(): void {
    window.clearInterval(this.timerId);
  }

  onReading(listener: ReadingListener): void {
    this.listeners.push(listener);
  }

  simulate(orientation: SimulatedOrientation): void {
    this.orientation = orientation;
  }

  private emitCurrentReading(): void {
    const reading: OrientationReading = {
      compassHeading: this.orientation.heading,
      accuracy: accuracyFromSensor(this.orientation.accuracy),
      beta: this.orientation.beta,
      gamma: this.orientation.gamma,
      screenAngle: 0,
    };
    this.listeners.forEach((listener) => listener(reading));
  }
}
