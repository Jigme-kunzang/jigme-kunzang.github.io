import type { Command } from "./Command";

export interface TargetEraser {
  clearTarget(): void;
}

export class ClearTargetCommand implements Command {
  constructor(private readonly navigation: TargetEraser) {}

  execute(): void {
    this.navigation.clearTarget();
  }
}
