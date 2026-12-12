#!/usr/bin/env node
// Hook Stop : avant que Claude termine, vérifie que typecheck et tests passent.
// Code de sortie 2 = Claude reçoit les erreurs et continue pour les corriger.
// Ne bloque qu'une fois de suite (stop_hook_active) pour éviter toute boucle.

import { readFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const CHECKS = ["typecheck", "test"];
const MAX_OUTPUT_LINES = 60;

function readHookInput() {
  return JSON.parse(readFileSync(0, "utf8"));
}

function readScripts() {
  const manifestPath = path.join(projectDir, "package.json");
  if (!existsSync(manifestPath)) return {};
  return JSON.parse(readFileSync(manifestPath, "utf8")).scripts ?? {};
}

function hasNoCodeChanges() {
  const git = spawnSync("git", ["status", "--porcelain", "--", "src", "tests"], {
    cwd: projectDir,
    encoding: "utf8",
  });
  return git.status === 0 && git.stdout.trim() === "";
}

function runScript(name) {
  return spawnSync("npm", ["run", name, "--silent"], {
    cwd: projectDir,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
}

function lastLines(text) {
  return text.trim().split("\n").slice(-MAX_OUTPUT_LINES).join("\n");
}

function main() {
  if (readHookInput().stop_hook_active) return 0;
  if (!existsSync(path.join(projectDir, "node_modules"))) return 0;

  const scripts = readScripts();
  if (!CHECKS.every((name) => name in scripts) || hasNoCodeChanges()) return 0;

  for (const name of CHECKS) {
    const result = runScript(name);
    if (result.status !== 0) {
      process.stderr.write(
        `« npm run ${name} » échoue. Corrige avant de terminer ` +
          `(ou explique pourquoi c'est volontaire, ex. phase rouge du TDD) :\n\n` +
          lastLines(`${result.stdout}\n${result.stderr}`),
      );
      return 2;
    }
  }
  return 0;
}

process.exit(main());
