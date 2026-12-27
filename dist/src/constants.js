"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.COMPILER_FILES = exports.SOLIDITYX_LONG_VERSION = exports.SOLIDITYX_VERSION = void 0;
/** Solidity version that the bundled SolidityX compiler implements. */
exports.SOLIDITYX_VERSION = "0.8.19";
/** Exact version string reported by the bundled compiler. */
exports.SOLIDITYX_LONG_VERSION = "0.8.19+commit.3f3b2a5d";
const RELEASE_URL = "https://github.com/dominant-strategies/SolidityX/releases/download/0.8.19-solidityx";
/**
 * The WASM build runs on every platform and gives the same output on each one.
 * soljson.js loads soljson.wasm from its own directory, so both are required.
 */
exports.COMPILER_FILES = [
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
//# sourceMappingURL=constants.js.map