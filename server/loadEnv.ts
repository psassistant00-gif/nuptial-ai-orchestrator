import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function unquote(value: string) {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function loadRootEnv() {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const envPaths = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(currentDir, "..", ".env"),
  ];

  const envPath = envPaths.find((candidate) => fs.existsSync(candidate));
  if (!envPath) return;

  const raw = fs.readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;

    const equalsIndex = trimmed.indexOf("=");
    if (equalsIndex === -1) continue;

    const key = trimmed.slice(0, equalsIndex).trim();
    const value = unquote(trimmed.slice(equalsIndex + 1));
    if (!key || process.env[key] !== undefined) continue;
    process.env[key] = value;
  }
}

loadRootEnv();
