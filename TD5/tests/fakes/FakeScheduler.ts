import type { ScheduledTask, Scheduler } from "../../src/ports/Scheduler";

interface RepeatingTask {
  readonly run: () => void;
  readonly intervalMs: number;
  elapsedMs: number;
  active: boolean;
}

const MICROTASK_ROUNDS = 10;

async function flushMicrotasks(): Promise<void> {
  for (let round = 0; round < MICROTASK_ROUNDS; round += 1) await Promise.resolve();
}

export class FakeScheduler implements Scheduler {
  private readonly tasks: RepeatingTask[] = [];

  repeat(run: () => void, intervalMs: number): ScheduledTask {
    const task: RepeatingTask = { run, intervalMs, elapsedMs: 0, active: true };
    this.tasks.push(task);
    return { cancel: () => (task.active = false) };
  }

  async advanceBy(milliseconds: number): Promise<void> {
    for (let elapsed = 1; elapsed <= milliseconds; elapsed += 1) {
      await this.advanceOneMillisecond();
    }
  }

  activeIntervals(): number[] {
    return this.tasks.filter((task) => task.active).map((task) => task.intervalMs);
  }

  private async advanceOneMillisecond(): Promise<void> {
    for (const task of this.tasks.filter((candidate) => candidate.active)) {
      task.elapsedMs += 1;
      if (task.elapsedMs < task.intervalMs) continue;
      task.elapsedMs = 0;
      task.run();
      await flushMicrotasks();
    }
  }
}
