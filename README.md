# quai-hardhat-plugin

Hardhat plugin that compiles contracts with [SolidityX](https://github.com/dominant-strategies/SolidityX), the Solidity fork for Quai Network.

Use it only if your contracts need the `etx` or `isaddrinternal` opcodes. Standard Solidity contracts work on Quai without this plugin.

## Installation

Requires Hardhat 2 and Node.js 18 or later.

```bash
npm install --save-dev quai-hardhat-plugin
```

```js
require("quai-hardhat-plugin");

module.exports = {
  solidity: {
    version: "0.8.19", // SolidityX is based on this version
    settings: { evmVersion: "london" },
  },
};
```

The first compilation downloads the compiler to your user cache. The plugin checks the SHA-256 checksum before each use.

## Use your own compiler

```js
solidityx: {
  compilerPath: "./solc",  // Native binary, or a soljson.js file
  isWasmCompiler: false,   // Default: true for .js files
}
```

## Changes in version 2

- The WASM compiler is the default. It works on macOS, Linux, and Windows, and in CI without a prompt.
- A `solc` file in the project root is no longer used automatically. Set `compilerPath` to use it.
- The plugin stops if the project asks for a Solidity version other than 0.8.19.
- The contract metadata has a different compiler version, so its hash is different from version 1.

## Acknowledgements

Special thanks to [Saiaman](https://github.com/saiaman), who created this plugin.
