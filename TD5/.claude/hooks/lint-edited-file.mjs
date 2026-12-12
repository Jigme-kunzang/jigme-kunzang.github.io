#!/usr/bin/env node
// Hook PostToolUse (Write|Edit) : formate puis lint le fichier .ts modifié.
// Code de sortie 2 = les erreurs ESLint sont renvoyées à Claude pour qu'il les corrige.

import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import path from "node:path";

const projectDir = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const LINTED_FOLDERS = ["src", "tests"];

function readEditedFilePath() {
  const input = JSON.parse(readFileSync(0, "utf8"));
  const filePath = input?.tool_input?.file_path ?? "";
  return filePath ? path.resolve(projectDir, filePath) : "";
}

function isLintedTypeScriptFile(filePath) {
  const relative = path.relative(projectDir, filePath);
  const topFolder = relative.split(path.sep)[0];
  return /\.tsx?$/.test(relative) && LINTED_FOLDERS.includes(topFolder);
}

function resolveBin(packageName) {
  const requireFromProject = createRequire(path.join(projectDir, "package.json"));
  try {
    const manifestPath = requireFromProject.resolve(`${packageName}/package.json`);
    const { bin } = JSON.parse(readFileSync(manifestPath, "utf8"));
    const relativeBin = typeof bin === "string" ? bin : bin[packageName];
    return path.join(path.dirname(manifestPath), relativeBin);
  } catch {
    return "";
  }
}

function runNodeBin(binPath, args) {
  return spawnSync(process.execPath, [binPath, ...args], { cwd: projectDir, encoding: "utf8" });
}

function main() {
  const filePath = readEditedFilePath();
  if (!filePath || !existsSync(filePath) || !isLintedTypeScriptFile(filePath)) return 0;

  const prettier = resolveBin("prettier");
  const eslint = resolveBin("eslint");
  if (!prettier || !eslint) return 0; // outils pas encore installés (avant l'étape 0)

  runNodeBin(prettier, ["--write", filePath]);
  const lint = runNodeBin(eslint, [filePath]);
  if (lint.status === 0) return 0;

  process.stderr.write(
    `ESLint a trouvé des problèmes dans ${filePath} (règles de INSTRUCTIONS.md).\n` +
      `Corrige-les sans désactiver de règle :\n\n${lint.stdout}${lint.stderr}`,
  );
  return 2;
}

process.exit(main());
