export interface Startable {
  start(): Promise<void>;
  stop(): void;
}
