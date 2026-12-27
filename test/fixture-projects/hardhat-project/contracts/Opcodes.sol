// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

// Compiles only with SolidityX: standard Solidity does not have isaddrinternal.
contract Opcodes {
    function isInternal(address account) external view returns (bool result) {
        assembly {
            result := isaddrinternal(account)
        }
    }
}
