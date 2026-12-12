import { INITIAL_APP_STATE, type AppState } from "./AppState";

export type StateListener = (state: AppState) => void;
export type Unsubscribe = () => void;

export class AppStateStore {
  private state: AppState;
  private readonly listeners = new Set<StateListener>();

  constructor(initialState: AppState = INITIAL_APP_STATE) {
    this.state = Object.freeze({ ...initialState });
  }

  getState(): AppState {
    return this.state;
  }

  update(changes: Partial<AppState>): void {
    const nextState = Object.freeze({ ...this.state, ...changes });
    this.state = nextState;
    this.listeners.forEach((listener) => listener(nextState));
  }

  subscribe(listener: StateListener): Unsubscribe {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }
}
