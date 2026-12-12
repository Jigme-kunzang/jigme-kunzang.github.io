export interface ScheduledTask {
  cancel(): void;
}

/**
 * Clock that runs a task at a fixed rate, separate from the render loop.
 *
 * @example
 * const task = scheduler.repeat(() => void service.detectOnce(), 150);
 * task.cancel();
 */
export interface Scheduler {
  /** Runs `task` every `intervalMs` milliseconds until the returned task is cancelled. */
  repeat(task: () => void, intervalMs: number): ScheduledTask;
}
