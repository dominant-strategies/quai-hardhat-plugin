import fs from "fs";
import path from "path";
import { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } from "hardhat/builtin-tasks/task-names";
import { extendConfig, subtask } from "hardhat/config";
import { HardhatPluginError } from "hardhat/plugins";
import { SolcBuild } from "hardhat/types/builtin-tasks/compile";
import { ensureCompiler } from "./compiler";
import { SOLIDITYX_LONG_VERSION, SOLIDITYX_VERSION } from "./constants";
import "./type-extensions";

const PLUGIN_NAME = "quai-hardhat-plugin";

extendConfig((config, userConfig) => {
  const { compilerPath, isWasmCompiler } = userConfig.solidityx ?? {};
  config.solidityx = {
    compilerPath:
      compilerPath === undefined ? undefined : path.resolve(config.paths.root, compilerPath),
    isWasmCompiler: isWasmCompiler ?? compilerPath?.endsWith(".js") ?? true,
  };
});

function customCompiler(compilerPath: string, isSolcJs: boolean, version: string): SolcBuild {
  if (!fs.existsSync(compilerPath) || !fs.statSync(compilerPath).isFile()) {
    throw new HardhatPluginError(
      PLUGIN_NAME,
      `No SolidityX compiler at ${compilerPath}. Correct solidityx.compilerPath, or remove it to use the verified download.`
    );
  }
  if (!isSolcJs) {
    try {
      fs.accessSync(compilerPath, fs.constants.X_OK);
    } catch {
      throw new HardhatPluginError(
        PLUGIN_NAME,
        `The SolidityX compiler is not executable. Run: chmod +x "${compilerPath}"`
      );
    }
  }
  return { version, longVersion: `${version}+solidityx.custom`, compilerPath, isSolcJs };
}

subtask(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD).setAction(
  async (
    { quiet, solcVersion }: { quiet: boolean; solcVersion: string },
    hre
  ): Promise<SolcBuild> => {
    const { compilerPath, isWasmCompiler } = hre.config.solidityx;
    if (compilerPath !== undefined) {
      return customCompiler(compilerPath, isWasmCompiler, solcVersion);
    }

    if (solcVersion !== SOLIDITYX_VERSION) {
      throw new HardhatPluginError(
        PLUGIN_NAME,
        `SolidityX is based on Solidity ${SOLIDITYX_VERSION}, but the project asks for ${solcVersion}. Set solidity.version to "${SOLIDITYX_VERSION}" in your Hardhat config.`
      );
    }

    try {
      return {
        version: SOLIDITYX_VERSION,
        longVersion: SOLIDITYX_LONG_VERSION,
        compilerPath: await ensureCompiler(undefined, undefined, () => {
          if (!quiet) console.log(`Downloading SolidityX ${SOLIDITYX_LONG_VERSION}`);
        }),
        isSolcJs: true,
      };
    } catch (error) {
      throw new HardhatPluginError(
        PLUGIN_NAME,
        `Could not get the SolidityX compiler: ${(error as Error).message}`,
        error as Error
      );
    }
  }
);
