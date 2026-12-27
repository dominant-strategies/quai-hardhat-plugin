/** Solidity version that the bundled SolidityX compiler implements. */
export declare const SOLIDITYX_VERSION = "0.8.19";
/** Exact version string reported by the bundled compiler. */
export declare const SOLIDITYX_LONG_VERSION = "0.8.19+commit.3f3b2a5d";
export interface CompilerFile {
    name: string;
    url: string;
    sha256: string;
}
/**
 * The WASM build runs on every platform and gives the same output on each one.
 * soljson.js loads soljson.wasm from its own directory, so both are required.
 */
export declare const COMPILER_FILES: CompilerFile[];
//# sourceMappingURL=constants.d.ts.map