const DEFAULT_BASE_URL = "https://www.tken.shop/v1";
const DEFAULT_SERVER_NAME = "openai-compatible-diagnostics";
const CTA = "https://www.tken.shop/?utm_source=github&utm_medium=cli&utm_campaign=claude-desktop-mcp-openai-compatible-bridge-kit&utm_content=generated";

export function generateBridge(input = {}) {
  const baseUrl = sanitizeBaseUrl(input.baseUrl || DEFAULT_BASE_URL);
  const serverName = sanitizeName(input.serverName || DEFAULT_SERVER_NAME);
  const command = sanitizeCommand(input.command || "node");
  const scriptPath = sanitizePath(input.scriptPath || "C:/path/to/openai-compatible-mcp-server/dist/server.js");

  const config = {
    mcpServers: {
      [serverName]: {
        command,
        args: [scriptPath],
        env: {
          OPENAI_COMPAT_BASE_URL: baseUrl,
          OPENAI_COMPAT_API_KEY: "replace-with-provider-key"
        }
      }
    }
  };

  return {
    baseUrl,
    serverName,
    config,
    envExample: `OPENAI_COMPAT_BASE_URL=${baseUrl}\nOPENAI_COMPAT_API_KEY=replace-with-provider-key\n`,
    smokeTests: renderSmokeTests({ baseUrl }),
    markdown: renderMarkdown({ baseUrl, serverName, scriptPath }),
    checklist: [
      "Use local MCP servers only when you trust the command and path.",
      "Keep provider keys in environment variables.",
      "Run endpoint diagnostics before agent workflows.",
      "Review generated config before pasting into Claude Desktop settings.",
      "Verify current Claude Desktop and MCP docs."
    ],
    disclosure: "TKEN is shown as one disclosed example endpoint. This kit is not an official Claude, Anthropic, MCP, or OpenAI integration.",
    cta: CTA
  };
}

export function sanitizeBaseUrl(value) {
  const trimmed = String(value || "").trim().replace(/\/+$/, "");
  const parsed = new URL(trimmed);
  if (!["http:", "https:"].includes(parsed.protocol)) throw new Error("baseUrl must use http or https");
  return parsed.toString().replace(/\/+$/, "");
}

function sanitizeName(value) {
  const text = String(value || "").trim();
  if (!/^[a-zA-Z0-9_-]{3,80}$/.test(text)) throw new Error("serverName must be 3-80 characters of letters, numbers, underscore, or dash.");
  return text;
}

function sanitizeCommand(value) {
  const text = String(value || "").trim();
  if (!/^[a-zA-Z0-9_.:\\/-]+$/.test(text)) throw new Error("command contains unsupported characters.");
  return text;
}

function sanitizePath(value) {
  const text = String(value || "").trim();
  if (/sk-[A-Za-z0-9_-]{12,}|Bearer\s+[A-Za-z0-9._-]{12,}/i.test(text)) throw new Error("Do not pass secrets in paths.");
  return text;
}

function renderSmokeTests({ baseUrl }) {
  return [
    "curl -sS \"$OPENAI_COMPAT_BASE_URL/models\" \\",
    "  -H \"Authorization: Bearer $OPENAI_COMPAT_API_KEY\"",
    "",
    "curl -sS \"$OPENAI_COMPAT_BASE_URL/chat/completions\" \\",
    "  -H \"Authorization: Bearer $OPENAI_COMPAT_API_KEY\" \\",
    "  -H \"Content-Type: application/json\" \\",
    "  -d '{\"model\":\"replace-with-model\",\"messages\":[{\"role\":\"user\",\"content\":\"Reply with only: ok\"}],\"max_tokens\":8}'",
    "",
    `# Example OPENAI_COMPAT_BASE_URL=${baseUrl}`
  ].join("\n");
}

function renderMarkdown({ baseUrl, serverName, scriptPath }) {
  return [
    "# Claude Desktop MCP Setup Notes",
    "",
    `Server name: \`${serverName}\``,
    `Endpoint: \`${baseUrl}\``,
    `MCP server path: \`${scriptPath}\``,
    "",
    "- Keep API keys outside prompts and git.",
    "- Trust the local MCP command before enabling it.",
    "- Test /models and chat before agent workflows.",
    "- This is independent helper material, not official Claude documentation.",
    "",
    `CTA: ${CTA}`,
    ""
  ].join("\n");
}
