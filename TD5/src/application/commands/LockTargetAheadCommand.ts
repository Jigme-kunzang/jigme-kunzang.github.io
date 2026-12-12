import type { Command } from "./Command";

export interface BearingLock {
  lockBearingAhead(): void;
}

export class LockTargetAheadCommand implements Command {
  constructor(private readonly navigation: BearingLock) {}

  execute(): void {
    this.navigation.lockBearingAhead();
  }
}
