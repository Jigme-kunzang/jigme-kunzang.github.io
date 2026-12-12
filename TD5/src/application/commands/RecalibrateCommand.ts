import type { Command } from "./Command";

export interface Recalibration {
  recalibrate(): void;
}

export class RecalibrateCommand implements Command {
  constructor(private readonly heading: Recalibration) {}

  execute(): void {
    this.heading.recalibrate();
  }
}
