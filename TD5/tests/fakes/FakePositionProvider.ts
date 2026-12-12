import type { GeoPosition } from "../../src/domain/geo/GeoPosition";
import type { PositionListener, PositionProvider } from "../../src/ports/PositionProvider";

export class FakePositionProvider implements PositionProvider {
  private readonly listeners: PositionListener[] = [];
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

  onPosition(listener: PositionListener): void {
    this.listeners.push(listener);
  }

  emit(position: GeoPosition): void {
    this.listeners.forEach((listener) => listener(position));
  }

  isRunning(): boolean {
    return this.running;
  }
}
