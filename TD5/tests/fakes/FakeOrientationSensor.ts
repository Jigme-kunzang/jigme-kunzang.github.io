import { UNKNOWN_ACCURACY } from "../../src/domain/angles/HeadingAccuracy";
import type {
  OrientationReading,
  OrientationSensor,
  ReadingListener,
} from "../../src/ports/OrientationSensor";

const UPRIGHT_NORTH_READING: OrientationReading = {
  compassHeading: 0,
  accuracy: UNKNOWN_ACCURACY,
  beta: 90,
  gamma: 0,
  screenAngle: 0,
};

export class FakeOrientationSensor implements OrientationSensor {
  private readonly listeners: ReadingListener[] = [];
  private running = false;
  private startBehavior: () => Promise<void> = () => Promise.resolve();

  failOnStartWith(error: Error): void {
    this.startBehavior = () => Promise.reject(error);
  }

  async start(): Promise<void> {
    await this.startBehavior();
    this.running = true;
  }

  stop(): void {
    this.running = false;
  }

  onReading(listener: ReadingListener): void {
    this.listeners.push(listener);
  }

  emit(changes: Partial<OrientationReading>): void {
    const reading = { ...UPRIGHT_NORTH_READING, ...changes };
    this.listeners.forEach((listener) => listener(reading));
  }

  isRunning(): boolean {
    return this.running;
  }
}
