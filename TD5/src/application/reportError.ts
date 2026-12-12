import { describeError } from "../shared/errors/describeError";
import type { AppStateStore } from "./AppStateStore";

export function reportError(store: AppStateStore, error: unknown): void {
  store.update({ notices: [...store.getState().notices, describeError(error)] });
}
