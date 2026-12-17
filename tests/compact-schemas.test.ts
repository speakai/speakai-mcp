import { describe, it, expect } from "vitest";
import axios from "axios";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { McpServer } from "@modelcontextprotocol/server";
import { registerAllTools, type RegisterOptions } from "../src/tools/index.js";

// Claude's directory caps the listing text plus the tool list at 250 KB and refuses deeply nested schemas.
// Leave room for the listing text.
const HOSTED_TOOL_LIST_BUDGET_BYTES = 210_000;
const MAX_SCHEMA_DEPTH = 8;

async function connect(options: RegisterOptions) {
  const posted: unknown[] = [];
  const api = axios.create({
    adapter: async (config) => {
      posted.push(JSON.parse(config.data ?? "null"));
      return { data: { status: "success", data: {} }, status: 200, statusText: "OK", headers: {}, config, request: {} };
    },
  });
  const server = new McpServer({ name: "speak-ai-test", version: "1.0.0" });
  registerAllTools(server, api, options);
  const [serverTransport, clientTransport] = InMemoryTransport.createLinkedPair();
  await server.connect(serverTransport);
  const client = new Client({ name: "test", version: "1.0.0" });
  await client.connect(clientTransport);
  return { client, posted };
}

const depth = (value: unknown): number =>
  value && typeof value === "object" ? 1 + Math.max(0, ...Object.values(value).map(depth)) : 0;

describe("compactSchemas (hosted server)", () => {
  it("keeps the hosted tool list within the directory size and nesting limits", async () => {
    const { client } = await connect({ aiChatAnswerOnly: true, compactSchemas: true });
    const { tools } = await client.listTools();

    expect(Buffer.byteLength(JSON.stringify(tools))).toBeLessThan(HOSTED_TOOL_LIST_BUDGET_BYTES);
    for (const tool of tools) {
      expect({ tool: tool.name, depth: depth(tool.inputSchema) }).toEqual({
        tool: tool.name,
        depth: expect.toSatisfy((d: number) => d <= MAX_SCHEMA_DEPTH),
      });
      expect(tool.outputSchema).toBeUndefined();
    }
  });

  it("advertises the same tools and input keys as the full schema", async () => {
    const full = (await (await connect({ aiChatAnswerOnly: true })).client.listTools()).tools;
    const compact = (await (await connect({ aiChatAnswerOnly: true, compactSchemas: true })).client.listTools()).tools;

    expect(compact.map((t) => t.name)).toEqual(full.map((t) => t.name));
    for (const [i, tool] of compact.entries()) {
      expect(Object.keys(tool.inputSchema.properties ?? {})).toEqual(Object.keys(full[i].inputSchema.properties ?? {}));
      expect(tool.inputSchema.required ?? []).toEqual(full[i].inputSchema.required ?? []);
    }
  });

  it("still validates a compact tool's call against the full schema", async () => {
    const { client, posted } = await connect({ compactSchemas: true });

    const bad = (await client.callTool({
      name: "create_dashboard",
      arguments: { title: "Calls", settings: { comments: { isEnabled: true, mode: "shout" } } },
    })) as any;
    expect(bad.isError).toBe(true);
    expect(bad.content[0].text).toContain("invalid input");
    expect(posted).toHaveLength(0);

    const badSuite = (await client.callTool({
      name: "update_voice_test_suite",
      arguments: { agentId: "a1", scenarios: [{ name: "Hi", userMessages: ["hello"], criteria: [{ name: "x" }] }] },
    })) as any;
    expect(badSuite.isError).toBe(true);
    expect(posted).toHaveLength(0);

    const good = (await client.callTool({
      name: "create_dashboard",
      arguments: { title: "Calls", widgets: [{ type: "narrative" }], settings: { comments: { isEnabled: true, mode: "view" } } },
    })) as any;
    expect(good.isError).toBeFalsy();
    expect(posted).toHaveLength(1);
    expect((posted[0] as any).settings).toEqual({ comments: { isEnabled: true, mode: "view" } });
  });

  it("returns the settings rules and schema from list_dashboard_widgets", async () => {
    const { client } = await connect({ compactSchemas: true });
    const result = (await client.callTool({ name: "list_dashboard_widgets", arguments: {} })) as any;
    const guide = JSON.parse(result.content[0].text).settingsGuide;

    expect(guide.rules).toContain("Do not pass settings unless the user explicitly asks");
    expect(Object.keys(guide.schema.properties)).toEqual(
      expect.arrayContaining(["fields", "feedback", "fieldEdits", "labels", "comments", "profiles"]),
    );
  });

  it("leaves out every voice agent tool when voiceAgents is false", async () => {
    const all = (await (await connect({ aiChatAnswerOnly: true })).client.listTools()).tools.map((t) => t.name);
    const hosted = (await (await connect({ aiChatAnswerOnly: true, compactSchemas: true, voiceAgents: false })).client.listTools()).tools.map((t) => t.name);

    const voiceNames = all.filter((name) => /voice|agent_analytics/.test(name));
    expect(voiceNames.length).toBeGreaterThan(40);
    expect(hosted.filter((name) => /voice|agent_analytics/.test(name))).toEqual([]);
    expect(hosted).toEqual(all.filter((name) => !voiceNames.includes(name)));
  });
});
