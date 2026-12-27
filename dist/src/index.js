"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const task_names_1 = require("hardhat/builtin-tasks/task-names");
const config_1 = require("hardhat/config");
const plugins_1 = require("hardhat/plugins");
const compiler_1 = require("./compiler");
const constants_1 = require("./constants");
require("./type-extensions");
const PLUGIN_NAME = "quai-hardhat-plugin";
(0, config_1.extendConfig)((config, userConfig) => {
    const { compilerPath, isWasmCompiler } = userConfig.solidityx ?? {};
    config.solidityx = {
        compilerPath: compilerPath === undefined ? undefined : path_1.default.resolve(config.paths.root, compilerPath),
        isWasmCompiler: isWasmCompiler ?? compilerPath?.endsWith(".js") ?? true,
    };
});
function customCompiler(compilerPath, isSolcJs, version) {
    if (!fs_1.default.existsSync(compilerPath) || !fs_1.default.statSync(compilerPath).isFile()) {
        throw new plugins_1.HardhatPluginError(PLUGIN_NAME, `No SolidityX compiler at ${compilerPath}. Correct solidityx.compilerPath, or remove it to use the verified download.`);
    }
    if (!isSolcJs) {
        try {
            fs_1.default.accessSync(compilerPath, fs_1.default.constants.X_OK);
        }
        catch {
            throw new plugins_1.HardhatPluginError(PLUGIN_NAME, `The SolidityX compiler is not executable. Run: chmod +x "${compilerPath}"`);
        }
    }
    return { version, longVersion: `${version}+solidityx.custom`, compilerPath, isSolcJs };
}
(0, config_1.subtask)(task_names_1.TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(async ({ quiet, solcVersion }, hre) => {
    const { compilerPath, isWasmCompiler } = hre.config.solidityx;
    if (compilerPath !== undefined) {
        return customCompiler(compilerPath, isWasmCompiler, solcVersion);
    }
    if (solcVersion !== constants_1.SOLIDITYX_VERSION) {
        throw new plugins_1.HardhatPluginError(PLUGIN_NAME, `SolidityX is based on Solidity ${constants_1.SOLIDITYX_VERSION}, but the project asks for ${solcVersion}. Set solidity.version to "${constants_1.SOLIDITYX_VERSION}" in your Hardhat config.`);
    }
    try {
        return {
            version: constants_1.SOLIDITYX_VERSION,
            longVersion: constants_1.SOLIDITYX_LONG_VERSION,
            compilerPath: await (0, compiler_1.ensureCompiler)(undefined, undefined, () => {
                if (!quiet)
                    console.log(`Downloading SolidityX ${constants_1.SOLIDITYX_LONG_VERSION}`);
            }),
            isSolcJs: true,
        };
    }
    catch (error) {
        throw new plugins_1.HardhatPluginError(PLUGIN_NAME, `Could not get the SolidityX compiler: ${error.message}`, error);
    }
});
//# sourceMappingURL=index.js.map