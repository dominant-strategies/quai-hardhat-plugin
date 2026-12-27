import { HardhatUserConfig } from "hardhat/types";

import "../../../src/index";

const config: HardhatUserConfig = {
  solidity: { version: "0.8.19", settings: { evmVersion: "london" } },
  defaultNetwork: "hardhat",
};

export default config;
