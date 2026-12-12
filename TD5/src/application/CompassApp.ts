import type { AppStateStore } from "./AppStateStore";
import { reportError } from "./reportError";
import type { Startable } from "./Startable";

export interface CompassAppDeps {
  readonly store: AppStateStore;
  readonly essential: Startable;
  readonly optional: readonly Startable[];
}

export class CompassApp {
  constructor(private readonly deps: CompassAppDeps) {}

  async start(): Promise<void> {
    const { store, essential, optional } = this.deps;
    store.update({ phase: "starting" });
    try {
      await essential.start();
      store.update({ phase: "running" });
      await Promise.all(optional.map((module) => this.startOptional(module)));
    } catch (error) {
      reportError(store, error);
      store.update({ phase: "failed" });
    }
  }

  stop(): void {
    const { store, essential, optional } = this.deps;
    [essential, ...optional].forEach((module) => module.stop());
    store.update({ phase: "idle" });
  }

  dismissNotices(): void {
    this.deps.store.update({ notices: [] });
  }

  private async startOptional(module: Startable): Promise<void> {
    try {
      await module.start();
    } catch (error) {
      reportError(this.deps.store, error);
    }
  }
}
