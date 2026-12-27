import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { COMPILER_FILES, CompilerFile, SOLIDITYX_VERSION } from "./constants";

const DOWNLOAD_TIMEOUT_MS = 120_000;

/** Directory shared by all projects of the current user. */
export function defaultCacheDir(): string {
  const base =
    process.env.XDG_CACHE_HOME ??
    (process.platform === "win32" ? process.env.LOCALAPPDATA : undefined) ??
    path.join(os.homedir(), ".cache");
  return path.join(base, "quai-hardhat-plugin", SOLIDITYX_VERSION);
}

function sha256(data: Uint8Array): string {
  return crypto.createHash("sha256").update(data).digest("hex");
}

function isValid(filePath: string, expected: string): boolean {
  return fs.existsSync(filePath) && sha256(fs.readFileSync(filePath)) === expected;
}

async function downloadFile(file: CompilerFile, target: string): Promise<void> {
  const response = await fetch(file.url, {
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Download of ${file.url} failed with HTTP ${response.status}`);
  }

  const data = new Uint8Array(await response.arrayBuffer());
  const actual = sha256(data);
  if (actual !== file.sha256) {
    throw new Error(
      `Checksum mismatch for ${file.name}: expected ${file.sha256}, got ${actual}. The file was not saved.`
    );
  }

  // Write to a temporary name first, so a stopped process cannot leave a partial file.
  const temporary = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, data);
  fs.renameSync(temporary, target);
}

/**
 * Returns the path of a verified SolidityX compiler and downloads it if necessary.
 * Cached files are verified on each call, so a changed file is never executed.
 */
export async function ensureCompiler(
  cacheDir: string = defaultCacheDir(),
  files: CompilerFile[] = COMPILER_FILES,
  onDownload: () => void = () => undefined
): Promise<string> {
  const missing = files.filter((file) => !isValid(path.join(cacheDir, file.name), file.sha256));
  if (missing.length > 0) {
    onDownload();
    fs.mkdirSync(cacheDir, { recursive: true });
    await Promise.all(missing.map((file) => downloadFile(file, path.join(cacheDir, file.name))));
  }
  return path.join(cacheDir, files[0].name);
}
