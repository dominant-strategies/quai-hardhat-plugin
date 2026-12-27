import { strict as assert } from "assert";
import crypto from "crypto";
import fs from "fs";
import http from "http";
import { AddressInfo } from "net";
import os from "os";
import path from "path";
import { TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD } from "hardhat/builtin-tasks/task-names";
import { ensureCompiler } from "../src/compiler";
import { useEnvironment } from "./helpers";

const sha256 = (data: string) => crypto.createHash("sha256").update(data).digest("hex");

describe("ensureCompiler", function () {
  const body = "module.exports = 1;";
  let server: http.Server;
  let requests: number;
  let url: string;
  let cacheDir: string;

  beforeEach(async function () {
    requests = 0;
    server = http.createServer((request, response) => {
      requests++;
      response.statusCode = request.url === "/missing" ? 404 : 200;
      response.end(body);
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    cacheDir = fs.mkdtempSync(path.join(os.tmpdir(), "solidityx-"));
  });

  afterEach(function () {
    server.close();
    fs.rmSync(cacheDir, { recursive: true, force: true });
  });

  it("downloads once and then uses the cache", async function () {
    const files = [{ name: "soljson.js", url, sha256: sha256(body) }];
    const compiler = await ensureCompiler(cacheDir, files);
    await ensureCompiler(cacheDir, files);
    assert.equal(fs.readFileSync(compiler, "utf8"), body);
    assert.equal(requests, 1);
  });

  it("rejects a wrong checksum and saves nothing", async function () {
    const files = [{ name: "soljson.js", url, sha256: sha256("other") }];
    await assert.rejects(ensureCompiler(cacheDir, files), /Checksum mismatch/);
    assert.deepEqual(fs.readdirSync(cacheDir), []);
  });

  it("replaces a cached file that was changed", async function () {
    const files = [{ name: "soljson.js", url, sha256: sha256(body) }];
    const compiler = await ensureCompiler(cacheDir, files);
    fs.writeFileSync(compiler, "changed");
    await ensureCompiler(cacheDir, files);
    assert.equal(fs.readFileSync(compiler, "utf8"), body);
  });

  it("reports an HTTP error", async function () {
    const files = [{ name: "soljson.js", url: `${url}/missing`, sha256: sha256(body) }];
    await assert.rejects(ensureCompiler(cacheDir, files), /HTTP 404/);
  });
});

describe("Hardhat integration", function () {
  this.timeout(150_000);
  useEnvironment("hardhat-project");

  it("compiles Quai opcodes with the verified compiler", async function () {
    await this.hre.run("compile", { force: true, quiet: true });
    const artifact = await this.hre.artifacts.readArtifact("Opcodes");
    const buildInfo = await this.hre.artifacts.getBuildInfo("contracts/Opcodes.sol:Opcodes");
    assert.ok(artifact.bytecode.length > 2);
    assert.equal(buildInfo?.solcLongVersion, "0.8.19+commit.3f3b2a5d");
  });

  it("refuses a Solidity version that SolidityX does not support", async function () {
    await assert.rejects(
      this.hre.run(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, { quiet: true, solcVersion: "0.8.20" }),
      /based on Solidity 0\.8\.19/
    );
  });

  it("reports a missing custom compiler", async function () {
    this.hre.config.solidityx.compilerPath = path.join(os.tmpdir(), "no-such-solc");
    await assert.rejects(
      this.hre.run(TASK_COMPILE_SOLIDITY_GET_SOLC_BUILD, { quiet: true, solcVersion: "0.8.19" }),
      /No SolidityX compiler/
    );
  });
});
