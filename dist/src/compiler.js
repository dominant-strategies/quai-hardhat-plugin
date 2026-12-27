"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultCacheDir = defaultCacheDir;
exports.ensureCompiler = ensureCompiler;
const crypto_1 = __importDefault(require("crypto"));
const fs_1 = __importDefault(require("fs"));
const os_1 = __importDefault(require("os"));
const path_1 = __importDefault(require("path"));
const constants_1 = require("./constants");
const DOWNLOAD_TIMEOUT_MS = 120_000;
/** Directory shared by all projects of the current user. */
function defaultCacheDir() {
    const base = process.env.XDG_CACHE_HOME ??
        (process.platform === "win32" ? process.env.LOCALAPPDATA : undefined) ??
        path_1.default.join(os_1.default.homedir(), ".cache");
    return path_1.default.join(base, "quai-hardhat-plugin", constants_1.SOLIDITYX_VERSION);
}
function sha256(data) {
    return crypto_1.default.createHash("sha256").update(data).digest("hex");
}
function isValid(filePath, expected) {
    return fs_1.default.existsSync(filePath) && sha256(fs_1.default.readFileSync(filePath)) === expected;
}
async function downloadFile(file, target) {
    const response = await fetch(file.url, {
        signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
    });
    if (!response.ok) {
        throw new Error(`Download of ${file.url} failed with HTTP ${response.status}`);
    }
    const data = new Uint8Array(await response.arrayBuffer());
    const actual = sha256(data);
    if (actual !== file.sha256) {
        throw new Error(`Checksum mismatch for ${file.name}: expected ${file.sha256}, got ${actual}. The file was not saved.`);
    }
    // Write to a temporary name first, so a stopped process cannot leave a partial file.
    const temporary = `${target}.${process.pid}.tmp`;
    fs_1.default.writeFileSync(temporary, data);
    fs_1.default.renameSync(temporary, target);
}
/**
 * Returns the path of a verified SolidityX compiler and downloads it if necessary.
 * Cached files are verified on each call, so a changed file is never executed.
 */
async function ensureCompiler(cacheDir = defaultCacheDir(), files = constants_1.COMPILER_FILES, onDownload = () => undefined) {
    const missing = files.filter((file) => !isValid(path_1.default.join(cacheDir, file.name), file.sha256));
    if (missing.length > 0) {
        onDownload();
        fs_1.default.mkdirSync(cacheDir, { recursive: true });
        await Promise.all(missing.map((file) => downloadFile(file, path_1.default.join(cacheDir, file.name))));
    }
    return path_1.default.join(cacheDir, files[0].name);
}
//# sourceMappingURL=compiler.js.map