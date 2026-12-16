import { McpServer } from "@modelcontextprotocol/server";
import { AxiosInstance } from "axios";
import { z } from "zod";
import { RESPONSE_PACES } from "@speakai/shared";
import { registerSpeakTool } from "./_helpers.js";
import type { RegisterOptions } from "./index.js";
import { speakClient, formatAxiosError } from "../client.js";

// Voice agents and conversations, under /v1/voice; companyId is stamped server-side, no tenancy id is passed here.
const chatSettingsSchema = z
  .object({
    welcomeMessage: z.string().optional().describe("The agent's opening line."),
    conversationStarters: z.array(z.string()).optional(),
    topicsToAvoid: z.array(z.string()).optional(),
    maxResponseLength: z.number().int().min(10).max(50).optional().describe("Words per response, 10-50."),
    maxSessionLength: z.number().int().positive().optional().describe("Minutes before the call ends."),
    language: z.string().optional(),
    responsePace: z.enum(RESPONSE_PACES as unknown as [string, ...string[]]).optional(),
  })
  .describe(
    "Sending this object replaces it whole on the stored agent, the same as voice/llm/avatar below -- fields you omit are not merged, they're dropped. Fetch get_voice_agent first and resend every key you want to keep.",
  );

export const voiceInputSchema = {
  name: z.string().min(1).describe("Required on create. Trimmed, non-empty."),
  personality: z.string().describe("Required on create. Free text describing the agent's tone."),
  instructions: z.string().describe("Required on create. The agent's system instructions."),
  voice: z
    .object({
      provider: z.string().describe("TTS provider, e.g. elevenlabs or openai."),
      voiceId: z.string(),
      model: z.string().optional(),
    })
    .describe("Required on create."),
  llm: z
    .object({
      provider: z.string().optional().describe("Must be one of the voice-agent LLM providers if sent."),
      model: z.string().optional().describe("Must be one of the voice-agent model ids if sent."),
    })
    .optional(),
  avatar: z
    .object({
      avatarId: z
        .string()
        .describe("Must match a row in your company's avatar catalog (list_voice_avatars) or the shared system catalog."),
    })
    .optional()
    .describe("Set to attach a video avatar; avatarUrl/provider are derived server-side from the catalog row."),
  chatSettings: chatSettingsSchema.optional(),
  conversationMode: z.enum(["voice", "avatar"]).optional(),
  folderId: z.string().optional().describe("Folder to file this agent's conversations under."),
  enableWebSearch: z.boolean().optional().describe("Let the agent search the web mid-call, separate from any attached knowledge base."),
};

export function register(server: McpServer, client?: AxiosInstance, options: RegisterOptions = {}): void {
  const api = client ?? speakClient;

  registerSpeakTool(server,
    "list_voice_agents",
    "List the voice agents in the company (newest first). Each agent includes its agentId, name, personality/instructions, and voice/stt/llm/avatar configuration. Use the returned agentId with get_voice_agent or to filter list_voice_conversations.",
    {},
    {
      title: "List Voice Agents",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async () => {
      try {
        const result = await api.get("/v1/voice/agents");
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "get_voice_agent",
    "Fetch a single voice agent by its agentId. Returns the full agent configuration. A cross-company agentId returns 404.",
    {
      agentId: z.string().min(1).describe("ID of the voice agent (from list_voice_agents)"),
    },
    {
      title: "Get Voice Agent",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async ({ agentId }) => {
      try {
        const result = await api.get(`/v1/voice/agents/${agentId}`);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "list_voice_conversations",
    "List the company's voice conversations (newest first). Optionally filter to a single agent. Each conversation includes its conversationId, agentId, status, duration, transcript summary, and usage/costs. Use conversationId with get_voice_conversation for the full record.",
    {
      agentId: z.string().optional().describe("Filter conversations to a single agent (from list_voice_agents)"),
      page: z.number().int().min(1).optional().describe("1-based page index (default 1)"),
      limit: z.number().int().min(1).max(200).optional().describe("Results per page (default 50, max 200)"),
    },
    {
      title: "List Voice Conversations",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async (params) => {
      try {
        const result = await api.get("/v1/voice/conversations", { params });
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "get_voice_conversation",
    "Fetch a single voice conversation by its conversationId, including transcript, usage, costs, and analysis. A cross-company conversationId returns 404.",
    {
      conversationId: z.string().min(1).describe("ID of the conversation (from list_voice_conversations)"),
    },
    {
      title: "Get Voice Conversation",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async ({ conversationId }) => {
      try {
        const result = await api.get(`/v1/voice/conversations/${conversationId}`);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "get_agent_analytics",
    "Owner analytics for one voice agent over a date range. Returns the range used; conversation totals with completion rate, average duration and returning callers; conversations per day split into web and phone; where callers are, their devices, browsers and traffic sources; web callers who left without saying anything and the number of open knowledge gaps (questions the agent could not answer); leads captured, handoffs and action items; engagement, sentiment, top topics, end reasons and satisfaction; busiest hours, weekdays and languages; and web versus phone counts. Test calls are left out unless includeTests is true, and the count of test calls is always returned. Leave start empty for all time; a start more than 5 years before end is moved up to 5 years. A cross-company agentId returns 404.",
    {
      agentId: z.string().min(1).describe("ID of the voice agent (from list_voice_agents)"),
      start: z.string().optional().describe("Start of the range (ISO 8601 date). Omit for all time. Must be before end."),
      end: z.string().optional().describe("End of the range (ISO 8601 date). Defaults to now."),
      tz: z.string().max(100).optional().describe("IANA time zone used to group by day, hour and weekday, e.g. America/Toronto (default UTC)."),
      compare: z.boolean().optional().describe("Also return the same KPIs for the period just before the range (default false). Needs start."),
      includeTests: z.boolean().optional().describe("Count the agent's test calls in the results (default false)."),
    },
    {
      title: "Get Voice Agent Analytics",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async (params) => {
      try {
        const result = await api.get("/v1/voice/analytics/agent", { params });
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "create_voice_agent",
    "Create a voice agent. Requires the OWNER or ADMIN role. name, personality, instructions, and voice (provider + voiceId) are required; everything else can be set now or later with update_voice_agent. Call list_voice_avatars or list_voices first to get valid ids. Voice agents never place calls: they only answer people who call the agent's number or open its link.",
    voiceInputSchema,
    {
      title: "Create Voice Agent",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    async (body) => {
      try {
        const result = await api.post("/v1/voice/agents", body);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "update_voice_agent",
    "Update a voice agent. Requires the OWNER or ADMIN role. Send only the top-level fields you want to change; agentId, companyId, and userId are immutable and silently dropped if sent. Object fields (voice, llm, avatar, chatSettings) each replace the stored object whole, not merge -- fetch get_voice_agent first and resend every key of an object field you're not fully replacing.",
    {
      agentId: z.string().min(1).describe("ID of the voice agent to update (from list_voice_agents)"),
      ...Object.fromEntries(
        Object.entries(voiceInputSchema).map(([key, schema]) => [key, (schema as z.ZodTypeAny).optional()])
      ),
    },
    {
      title: "Update Voice Agent",
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: false,
    },
    async ({ agentId, ...body }) => {
      try {
        const result = await api.put(`/v1/voice/agents/${agentId}`, body);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "list_voice_avatars",
    "List the video avatars available to attach to a voice agent (your company's own uploads plus the shared system catalog). Use the returned avatarId with create_voice_agent or update_voice_agent.",
    {},
    {
      title: "List Voice Avatars",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async () => {
      try {
        const result = await api.get("/v1/voice/avatars");
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "list_voices",
    "List the text-to-speech voices available to a voice agent. Use the returned provider/voiceId with create_voice_agent or update_voice_agent's voice field. When an agent's llm.model is a Live (speech-to-speech) model, its usable voices are a fixed, smaller set scoped to that model instead of this full catalog.",
    {},
    {
      title: "List Voices",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async () => {
      try {
        const result = await api.get("/v1/voice/voices");
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    }
  );

  registerSpeakTool(server,
    "delete_voice_agent",
    "Delete a voice agent. Requires the OWNER or ADMIN role. The agent is marked deleted and no tool can restore it: it stops appearing in list_voice_agents, and its share link, embedded widget, questions, and test suite stop working. Its stored data is not erased, past conversations stay in list_voice_conversations, and phone numbers assigned to it are not released.",
    { agentId: z.string().min(1).describe("ID of the voice agent to delete (from list_voice_agents)") },
    { title: "Delete Voice Agent", readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true },
    async ({ agentId }) => {
      try {
        const result = await api.delete(`/v1/voice/agents/${agentId}`);
        return { content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }], isError: true };
      }
    }
  );

  registerSpeakTool(server,
    "create_voice_agent_from_prompt",
    "Create a new voice agent from a plain-English description, via an LLM call. Requires the OWNER or ADMIN role. Saves a draft agent, then generates and saves its name, personality, instructions, chat settings, and default voice, speech-to-text, and LLM settings. Does not assign a phone number. Voice agents never place calls: they only answer people who call the agent's number or open its link. The response includes the new agentId plus either the generated agent, or needsFollowUp: true with a followUpQuestion when the prompt is too vague. In that case the draft agent still exists with placeholder settings; call generate_voice_agent_config on that agentId with more detail.",
    {
      prompt: z.string().min(1).describe("Plain-English description of the agent to build, e.g. \"a friendly front desk agent for a software company that answers product questions and books demos\"."),
      name: z.string().optional().describe("Initial name for the draft agent. Replaced by the generated name when generation succeeds; kept only if the response asks a follow-up question."),
      manualInstructions: z.string().optional().describe("Requirements the generated instructions must include. Generation still runs; when this is sent, no follow-up question is returned even if the prompt is vague."),
    },
    { title: "Create Voice Agent From Prompt", readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    async (body) => {
      try {
        const result = await api.post("/v1/voice/agents/generation", body);
        return { content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }], isError: true };
      }
    }
  );

  registerSpeakTool(server,
    "generate_voice_agent_config",
    "Run the same prompt-to-config generation as create_voice_agent_from_prompt, but against an existing agent instead of creating a new one. Requires the OWNER or ADMIN role. On success the generated config is saved onto the agent immediately, overwriting its current name, personality, instructions, chat settings, and voice, speech-to-text, and LLM settings. If the prompt is too thin and manualInstructions was not sent, the response has needsFollowUp: true with a follow-up question instead — call this again with more detail.",
    {
      agentId: z.string().min(1).describe("ID of the existing voice agent to generate config for (from list_voice_agents)"),
      prompt: z.string().min(1).describe("Plain-English description of what the agent should do."),
      manualInstructions: z.string().optional().describe("Requirements the generated instructions must include. Generation still runs; when this is sent, no follow-up question is returned even if the prompt is vague."),
    },
    { title: "Generate Voice Agent Config", readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
    async ({ agentId, ...body }) => {
      try {
        const result = await api.post(`/v1/voice/agents/${agentId}/generation/generate`, body);
        return { content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }], isError: true };
      }
    }
  );

  registerSpeakTool(server,
    "get_voice_agent_setup_guide",
    "Discovery + how-to helper for building and operating a Speak AI voice agent end to end. Returns the four configuration pieces every agent is built from, which tool covers each one, the recommended build order, and how testing/questions/knowledge-base/intelligence tools chain together after the agent exists. Call this before create_voice_agent or create_voice_agent_from_prompt if you are not already familiar with this tool surface.",
    {},
    { title: "Get Voice Agent Setup Guide", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    async () => {
      const data = {
        overview:
          "A voice agent is a standalone resource: create it once, then it holds live spoken conversations, asking configured questions and answering from a knowledge base. It is built from four independent pieces, plus optional testing, sharing, and self-improvement layers.",
        buildOrder: [
          {
            step: 1,
            piece: "The agent record itself",
            tools: ["create_voice_agent", "create_voice_agent_from_prompt"],
            notes: "name, personality, instructions, and voice (provider+voiceId) are the only required fields. Call list_voices and list_voice_avatars first to get valid ids.",
          },
          {
            step: 2,
            piece: "Voice & avatar",
            tools: ["list_voices", "list_voice_avatars", "update_voice_agent"],
            notes: "Every agent needs a voice. It only needs an avatar if conversationMode is video_avatar.",
          },
          {
            step: 3,
            piece: "Instructions & behavior",
            tools: ["update_voice_agent", "generate_voice_agent_config"],
            notes: "personality/instructions are plain fields on the agent record; generate_voice_agent_config can (re)write them from a prompt instead of hand-authoring.",
          },
          {
            step: 4,
            piece: "Questions",
            tools: ["list_voice_question_templates", "create_voice_question", "reorder_voice_questions"],
            notes: "Optional. Attaches a question template to the agent so it collects structured data mid-call. See the Questions tool group.",
          },
          {
            step: 5,
            piece: "Knowledge base",
            tools: ["Knowledge Base tool group (separate from voice agents)"],
            notes: "Optional. A knowledge base collection is attached to the agent from the Knowledge Base API, not a voice-agent tool -- an agent has no documents of its own until one is attached.",
          },
        ],
        afterTheAgentExists: [
          {
            area: "Testing",
            tools: [
              "get_voice_test_suite",
              "update_voice_test_suite",
              "generate_voice_test_suite",
              ...(options.voiceTestRuns === false ? [] : ["start_voice_test_run", "get_active_voice_test_run"]),
            ],
            notes: options.voiceTestRuns === false
              ? "Scripted test scenarios for the agent. This server does not expose the run tools."
              : "Scripted scenarios and a run history. A run sends each enabled scenario's user messages to the agent as text and grades every criterion. Poll get_active_voice_test_run for progress.",
          },
          {
            area: "Feedback / self-improvement (Intelligence)",
            tools: [
              "list_voice_kb_gaps",
              "list_voice_faq_suggestions",
              "analyze_voice_instruction_gaps",
              "list_voice_agent_resources",
            ],
            notes: "What the agent surfaces from real calls: knowledge it lacked, questions callers repeat, and gaps in its own instructions. Nothing is written automatically -- every suggestion needs an explicit add/apply/dismiss call.",
          },
          {
            area: "Conversations & analytics",
            tools: ["list_voice_conversations", "get_voice_conversation"],
            notes: "Read call history and transcripts once the agent has taken calls.",
          },
        ],
        commonMistakes: [
          "Calling create_voice_agent with a made-up voiceId instead of one from list_voices -- the create call fails validation.",
          ...(options.voiceTestRuns === false
            ? []
            : ["Reading scores from start_voice_test_run's response -- it returns the run in queued status; poll get_active_voice_test_run until it finishes, then read get_voice_test_run."]),
          "Looking for a knowledge-base tool in this group -- collections are managed by the separate Knowledge Base tool group and only attached here.",
        ],
      };
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );
}
