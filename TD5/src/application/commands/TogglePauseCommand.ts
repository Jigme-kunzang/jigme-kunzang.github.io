import type { AppStateStore } from "../AppStateStore";
import type { Command } from "./Command";

export class TogglePauseCommand implements Command {
  constructor(private readonly store: AppStateStore) {}

  execute(): void {
    this.store.update({ paused: !this.store.getState().paused });
  }
}
