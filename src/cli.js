#!/usr/bin/env node
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { generateBridge } from "./generator.js";

const args = parseArgs(process.argv.slice(2));

try {
  const result = generateBridge({
    baseUrl: args.baseUrl,
    serverName: args.serverName,
    command: args.command,
    scriptPath: args.scriptPath
  });
  if (args.write) {
    mkdirSync(args.write, { recursive: true });
    writeFileSync(join(args.write, "claude-desktop-mcp-config.json"), `${JSON.stringify(result.config, null, 2)}\n`);
    writeFileSync(join(args.write, ".env.example"), result.envExample);
    writeFileSync(join(args.write, "smoke-tests.sh"), result.smokeTests);
    writeFileSync(join(args.write, "setup-notes.md"), result.markdown);
  }
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

function parseArgs(argv) {
  const out = {};
  for (let index = 0; index < argv.length; index += 1) {
    const item = argv[index];
    if (!item.startsWith("--")) continue;
    const key = item.slice(2).replace(/-([a-z])/g, (_, char) => char.toUpperCase());
    const next = argv[index + 1];
    if (!next || next.startsWith("--")) out[key] = true;
    else {
      out[key] = next;
      index += 1;
    }
  }
  return out;
}
