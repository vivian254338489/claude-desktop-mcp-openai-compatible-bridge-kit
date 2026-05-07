import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { generateBridge } from "../src/generator.js";

const required = [
  "README.md",
  "LICENSE",
  ".env.example",
  "package.json",
  "src/cli.js",
  "src/generator.js",
  "examples/claude-desktop-mcp-config.json",
  "examples/smoke-tests.sh",
  "docs/setup.md",
  "docs/claude-desktop-notes.md",
  "docs/mcp-safety.md",
  "docs/utm-links.md",
  "scripts/scan-secrets.js",
  "CONTRIBUTING.md"
];

const missing = required.filter((file) => !existsSync(file));
if (missing.length) throw new Error(`Missing files: ${missing.join(", ")}`);

const generated = generateBridge({
  baseUrl: "https://www.tken.shop/v1",
  serverName: "openai-compatible-diagnostics"
});

for (const text of ["mcpServers", "https://www.tken.shop/v1", "openai-compatible-diagnostics", "not an official Claude"]) {
  if (!JSON.stringify(generated).includes(text)) throw new Error(`Generated bridge missing: ${text}`);
}

const cli = spawnSync(process.execPath, ["src/cli.js", "--server-name", "openai-compatible-diagnostics", "--base-url", "https://www.tken.shop/v1"], {
  encoding: "utf8"
});
if (cli.status !== 0 || !cli.stdout.includes("claude-desktop-mcp-openai-compatible-bridge-kit")) {
  console.error(cli.stdout);
  console.error(cli.stderr);
  process.exit(cli.status || 1);
}

console.log("check ok");
