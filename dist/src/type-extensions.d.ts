import "hardhat/types/config";
declare module "hardhat/types/config" {
    interface HardhatUserConfig {
        solidityx?: {
            /** Path to your own SolidityX compiler. Omit it to use the verified download. */
            compilerPath?: string;
            /** Set to true if compilerPath is a soljson.js build. Default: true for .js files. */
            isWasmCompiler?: boolean;
        };
    }
    interface HardhatConfig {
        solidityx: {
            compilerPath?: string;
            isWasmCompiler: boolean;
        };
    }
}
//# sourceMappingURL=type-extensions.d.ts.map