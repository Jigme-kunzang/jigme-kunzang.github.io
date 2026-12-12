import type { Startable } from "../../src/application/Startable";

export class FakeStartable implements Startable {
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

  isRunning(): boolean {
    return this.running;
  }
}
