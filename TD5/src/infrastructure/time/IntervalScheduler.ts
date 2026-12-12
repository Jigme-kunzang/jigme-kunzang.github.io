import type { ScheduledTask, Scheduler } from "../../ports/Scheduler";

export class IntervalScheduler implements Scheduler {
  repeat(task: () => void, intervalMs: number): ScheduledTask {
    const intervalId = window.setInterval(task, intervalMs);
    return { cancel: () => window.clearInterval(intervalId) };
  }
}
