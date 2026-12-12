import type { AppStateStore } from "../AppStateStore";
import { ClearTargetCommand, type TargetEraser } from "./ClearTargetCommand";
import type { Command } from "./Command";
import { type BearingLock, LockTargetAheadCommand } from "./LockTargetAheadCommand";
import { RecalibrateCommand, type Recalibration } from "./RecalibrateCommand";
import { TogglePauseCommand } from "./TogglePauseCommand";

export interface CommandTargets {
  readonly store: AppStateStore;
  readonly heading: Recalibration;
  readonly navigation: BearingLock & TargetEraser;
}

export interface AppCommands {
  readonly togglePause: Command;
  readonly lockAhead: Command;
  readonly recalibrate: Command;
  readonly clearTarget: Command;
}

export function createAppCommands({ store, heading, navigation }: CommandTargets): AppCommands {
  return {
    togglePause: new TogglePauseCommand(store),
    lockAhead: new LockTargetAheadCommand(navigation),
    recalibrate: new RecalibrateCommand(heading),
    clearTarget: new ClearTargetCommand(navigation),
  };
}
