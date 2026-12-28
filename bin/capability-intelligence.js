#!/usr/bin/env node
import { runCli } from "../src/cli.js";

try {
  const exitCode = await runCli(process.argv.slice(2));
  if (typeof exitCode === "number") process.exitCode = exitCode;
} catch (error) {
  const message = /^Port must be|^Missing value for --[a-z]+$|^Option --[a-z]+ may only be provided once\.$/.test(error.message)
    ? error.message : "Check the command, options and local access with capability --help.";
  console.error(`Capability Intelligence failed: ${message}`);
  process.exitCode = 1;
}
