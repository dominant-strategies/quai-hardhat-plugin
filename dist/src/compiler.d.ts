import { CompilerFile } from "./constants";
/** Directory shared by all projects of the current user. */
export declare function defaultCacheDir(): string;
/**
 * Returns the path of a verified SolidityX compiler and downloads it if necessary.
 * Cached files are verified on each call, so a changed file is never executed.
 */
export declare function ensureCompiler(cacheDir?: string, files?: CompilerFile[], onDownload?: () => void): Promise<string>;
//# sourceMappingURL=compiler.d.ts.map