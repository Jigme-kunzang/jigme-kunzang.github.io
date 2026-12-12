import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
  { ignores: ["dist/", "coverage/", ".claude/"] },
  tseslint.configs.recommended,
  {
    files: ["src/**/*.ts", "tests/**/*.ts"],
    rules: {
      "max-lines-per-function": ["error", { max: 20, skipBlankLines: true, skipComments: true }],
      "max-params": ["error", 3],
      "max-lines": ["error", { max: 200, skipBlankLines: true }],
      "max-depth": ["error", 3],
      complexity: ["error", 8],
      "no-warning-comments": ["warn", { terms: ["fixme", "xxx"] }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": "error",
    },
  },
);
