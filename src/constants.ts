/** Solidity version that the bundled SolidityX compiler implements. */
export const SOLIDITYX_VERSION = "0.8.19";

/** Exact version string reported by the bundled compiler. */
export const SOLIDITYX_LONG_VERSION = "0.8.19+commit.3f3b2a5d";

const RELEASE_URL =
  "https://github.com/dominant-strategies/SolidityX/releases/download/0.8.19-solidityx";

export interface CompilerFile {
  name: string;
  url: string;
  sha256: string;
}

/**
 * The WASM build runs on every platform and gives the same output on each one.
 * soljson.js loads soljson.wasm from its own directory, so both are required.
 */
export const COMPILER_FILES: CompilerFile[] = [
  {
    name: "soljson.js",
    url: `${RELEASE_URL}/soljson.js`,
    sha256: "de53e186d090db6be152ec34c8df5f8f3ff925839a8d3160ad19b57b504d9033",
  },
  {
    name: "soljson.wasm",
    url: `${RELEASE_URL}/soljson.wasm`,
    sha256: "8b8744d4bbfc79e3e727ad20cf4041c17392f7f9d03cc4c3d7ee2ef125619ec6",
  },
];
