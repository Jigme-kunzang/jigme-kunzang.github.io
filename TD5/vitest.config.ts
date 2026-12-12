import { defineConfig } from "vitest/config";

const DOMAIN_COVERAGE_PERCENT = 90;
const APPLICATION_COVERAGE_PERCENT = 80;

function sameThresholdForAllMetrics(percent: number) {
  return { lines: percent, functions: percent, branches: percent, statements: percent };
}

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/domain/**/*.ts", "src/application/**/*.ts"],
      thresholds: {
        "src/domain/**": sameThresholdForAllMetrics(DOMAIN_COVERAGE_PERCENT),
        "src/application/**": sameThresholdForAllMetrics(APPLICATION_COVERAGE_PERCENT),
      },
    },
  },
});
