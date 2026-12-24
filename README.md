<p align="center">
  <img src="assets/logo.png" alt="Speak AI" width="120" />
</p>

<h1 align="center">Connect Speak AI to Claude, ChatGPT and other AI assistants in 60 seconds</h1>

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-speakai-speakai-mcp-3a0f70cb/badge.svg)](https://www.tensorblock.co/mcp/servers/github-speakai-speakai-mcp-3a0f70cb)

<p align="center">
  <strong>For researchers, revenue teams, meeting-heavy teams, and media workflows.</strong><br/>
  No Terminal. No npm. No JSON config files.<br/>
  Works with Claude, ChatGPT, Cursor, VS Code, Windsurf, Gemini CLI, GitHub Copilot CLI, Copilot Studio, Zed, Goose, opencode, Mistral Le Chat, Perplexity, Muse, OpenClaw and any MCP client.
</p>

<p align="center">
  <a href="https://docs.speakai.co/mcp"><strong>Installation guide at docs.speakai.co/mcp →</strong></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@speakai/mcp-server"><img src="https://img.shields.io/npm/v/@speakai/mcp-server" alt="npm version" /></a>
  <a href="https://modelcontextprotocol.io"><img src="https://img.shields.io/badge/MCP-compatible-blue" alt="MCP compatible" /></a>
  <a href="https://opensource.org/licenses/MIT"><img src="https://img.shields.io/badge/license-MIT-green" alt="License: MIT" /></a>
</p>

---

## What this does

Speak AI transcribes your interviews, sales calls, research sessions, webinars, podcasts, and team meetings, then extracts AI insights like summaries, action items, sentiment, and themes.

This connector is built on MCP, the open standard AI assistants use to connect to apps, so it brings all of that into Claude, ChatGPT, Cursor, Muse or any other MCP-compatible assistant. Once installed, you can ask:

- "Find the last 10 customer interviews that mention pricing, group the feedback by theme, and cite the source recordings."
- "Summarize this week's team meetings into decisions, action items, owners, and unresolved risks."
- "Pull exact customer quotes about onboarding friction from recent research calls and format them for a product brief."
- "Find a strong 30-second highlight from the latest webinar, create a clip, and export captions."

The AI does the searching, summarizing, and citing. Your recordings stay in your Speak AI workspace; the assistant only queries them through this connector.

---

## Install (pick your tool)

> **Start with the hosted connector.** Every assistant below connects to `https://api.speakai.co/v1/mcp` and signs you in through your browser on Speak AI's own page, where you can sign in or create a free account. There is no API key to copy. An API key setup is still available for local file upload, scripts and machines with no browser; see [Developer reference](#developer-reference-cli-api-advanced-setup).

> **Don't know which one to pick?** Install it in the AI assistant you already use. Every option below connects to the same Speak AI account.

### Claude.ai (web)

1. Open [claude.ai/settings/connectors](https://claude.ai/settings/connectors)
2. Click **Add custom connector**
3. Name it **Speak AI** and paste `https://api.speakai.co/v1/mcp`, then click **Add**
4. A permission popup asks you to log into Speak AI and click **Allow**
5. Done. Speak AI shows in your connector list with its tools ready to use. Open a new chat and ask about your recordings.

<details>
<summary>What each step looks like (screenshots)</summary>

**3. Add custom connector dialog**: name and URL filled in.

![Claude add custom connector dialog](./assets/claude/1.connector.png)

**5. Connected**: Speak AI tools appear in your connector list.

![Speak AI connected in Claude](./assets/claude/2.connected.png)

</details>

<details>
<summary>Developer alternative: manual setup with an API key</summary>

Get a key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys), then in step 3 expand **Advanced settings** and add `Authorization` = `Bearer <your-key>` before clicking Add.

</details>

### Claude Desktop

1. Open Claude Desktop → **Settings → Connectors → Add custom connector**
2. Paste `https://api.speakai.co/v1/mcp`
3. Click **Add**. A permission popup opens. Sign in to Speak AI and click **Allow** on the screen that appears.
4. Done.

<details>
<summary>Developer alternative: manual setup with an API key</summary>

Get a key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys), then in step 2 also expand **Custom headers** and add:

- **Header name:** `Authorization`
- **Header value:** `Bearer <your-speak-api-key>`

Then click Add.

</details>

### ChatGPT

**[Install Speak AI in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6ac2ff7ad9b481918e5eef0343cf3c7b)**

1. Open [Speak AI in ChatGPT](https://chatgpt.com/plugins/plugin_asdk_app_6ac2ff7ad9b481918e5eef0343cf3c7b) while signed in to ChatGPT
2. Click **Install plugin**
3. ChatGPT opens a new tab to Speak AI. Sign in (or click **Confirm** if already logged in) to authorize. You'll be redirected back; close the tab and return to ChatGPT.
4. **Per-chat:** open a chat, click the **+** menu, and enable **Speak AI** for that chat.

<details>
<summary>What each step looks like (screenshots)</summary>

**3. Authorize on Speak AI**: sign in or click Confirm if you're already signed in.

![Speak AI authorization screen](./assets/openai/3.speak-auth.png)

**4. Connected**: Speak AI now shows in your ChatGPT apps list.

![Speak AI connected in ChatGPT](./assets/openai/4.connected.png)

</details>

<details>
<summary>Trouble connecting?</summary>

- **Authorization tab doesn't show a "you're connected" page**: if you land on the plain Speak AI dashboard with no confirmation, the authorization still went through. Close that tab and return to ChatGPT.
- **Install keeps reopening the dashboard**: fully close and reopen ChatGPT, then check **Settings → Apps & Connectors**. Speak AI should already be listed there.
- **"No actions available" inside a chat**: make sure you've enabled Speak AI from the per-chat **+** menu (step 4 above).
- **Can't install plugins in your ChatGPT account**: ask your ChatGPT admin to allow Speak AI, or add it as a custom connector instead: **Settings → Apps & Connectors → Advanced**, turn on **Developer Mode**, click **Create**, paste `https://api.speakai.co/v1/mcp` and choose **OAuth**.

Still stuck? Email [success@speakai.co](mailto:success@speakai.co).

</details>

### Claude Code (terminal)

Add the hosted connector, then sign in:

```sh
claude mcp add --transport http speakai https://api.speakai.co/v1/mcp
claude mcp login speakai
```

`claude mcp login` opens Speak AI's sign-in page in your browser. Sign in or create an account, then click **Allow**. You can also type `/mcp` inside Claude Code, pick **speakai** and choose to authenticate. On a machine with no browser (for example over SSH), run `claude mcp login speakai --no-browser`, open the printed link on another device, and paste the address your browser ends on back into the terminal.

Add `--scope user` to the first command to use Speak AI in every project instead of only the current one.

**Or install the plugin**, which adds the same hosted connector plus Speak AI skills:

1. Add the official marketplace (one-time): `/plugin marketplace add claude-plugins-official`
2. Install the plugin: `/plugin install speakai@claude-plugins-official`
3. Activate it: `/reload-plugins`
4. Type `/mcp`, pick **speakai** and sign in to Speak AI in your browser.

If `/plugin install` doesn't find Speak AI, refresh the local catalog with `/plugin marketplace update claude-plugins-official` and retry.

<details>
<summary>Alternative: send an API key instead of signing in</summary>

```sh
claude mcp add --transport http speakai https://api.speakai.co/v1/mcp \
  --header "Authorization: Bearer $SPEAKAI_KEY"
```

Set `SPEAKAI_KEY` in your shell first. Generate a key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

</details>

### Codex (terminal)

```sh
codex mcp add speakai --url https://api.speakai.co/v1/mcp
```

Codex detects that Speak AI uses browser sign-in and opens Speak AI's sign-in page right away. Sign in or create an account, then click **Allow**. If the browser did not open, or you closed it before finishing, run:

```sh
codex mcp login speakai
```

Check the connection with `codex mcp list`; Speak AI shows **OAuth** in the Auth column.

<details>
<summary>Alternative: send an API key instead of signing in</summary>

```sh
export SPEAKAI_KEY="your-api-key"
codex mcp add speakai --url https://api.speakai.co/v1/mcp --bearer-token-env-var SPEAKAI_KEY
```

Generate a key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

</details>

### Cursor

[![Add to Cursor](https://img.shields.io/badge/Cursor-Install_Speak_AI-000000?logo=cursor&logoColor=white&style=for-the-badge)](cursor://anysphere.cursor-deeplink/mcp/install?name=speakai&config=eyJ1cmwiOiJodHRwczovL2FwaS5zcGVha2FpLmNvL3YxL21jcCJ9)

Click the button, or add this to `~/.cursor/mcp.json` (every project) or `.cursor/mcp.json` (one project):

```json
{
  "mcpServers": {
    "speakai": {
      "url": "https://api.speakai.co/v1/mcp"
    }
  }
}
```

Then open **Cursor Settings → Tools & MCP**. Speak AI shows that it needs a login; click it to open Speak AI's sign-in page in your browser, sign in or create an account, and click **Allow**.

<details>
<summary>Alternative: local setup with an API key</summary>

Use the manual stdio setup in the Developer reference at the bottom of this README.

</details>

### VS Code

[![Add to VS Code](https://img.shields.io/badge/VS_Code-Install_Speak_AI-007ACC?logo=visualstudiocode&logoColor=white&style=for-the-badge)](https://vscode.dev/redirect/mcp/install?name=speakai&config=%7B%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fapi.speakai.co%2Fv1%2Fmcp%22%7D)

Click the button. VS Code registers itself automatically and opens the permission popup. Sign in to Speak AI and click **Allow**.

<details>
<summary>Developer alternative: manual setup with an API key</summary>

Use the manual stdio setup in the Developer reference at the bottom of this README.

</details>

### Windsurf

Windsurf connects to the remote server over HTTP through its MCP config file. Follow the steps at [docs.speakai.co/mcp/setup/windsurf](https://docs.speakai.co/mcp/setup/windsurf/).

### Muse

Muse, Meta's personal AI assistant, connects with one-click OAuth and no API key. Follow the steps at [docs.speakai.co/mcp/setup/muse](https://docs.speakai.co/mcp/setup/muse/).

### OpenClaw / ClawHub

Speak AI is published as a skill on ClawHub for OpenClaw-compatible agents.

1. Visit the [Speak AI skill page on ClawHub](https://clawhub.ai/skills/speakai)
2. Follow the install instructions for your agent, for example `clawhub install speakai` from the ClawHub CLI
3. Set your `SPEAK_API_KEY` environment variable. Generate one at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

### Gemini CLI

Run `gemini mcp add --transport http speakai https://api.speakai.co/v1/mcp`, then type `/mcp auth speakai` in Gemini CLI to sign in through your browser. Steps: [docs.speakai.co/mcp/setup/gemini-cli](https://docs.speakai.co/mcp/setup/gemini-cli/).

### GitHub Copilot CLI

Copilot CLI connects with your API key through `~/.copilot/mcp-config.json`. Steps: [docs.speakai.co/mcp/setup/github-copilot-cli](https://docs.speakai.co/mcp/setup/github-copilot-cli/).

### Microsoft Copilot Studio

Add Speak AI to an agent as a Model Context Protocol tool with OAuth 2.0 dynamic discovery. Steps: [docs.speakai.co/mcp/setup/copilot-studio](https://docs.speakai.co/mcp/setup/copilot-studio/).

### Zed

Add a remote server in Settings, AI, MCP Servers, and sign in through your browser. Steps: [docs.speakai.co/mcp/setup/zed](https://docs.speakai.co/mcp/setup/zed/).

### Goose

Install with one click from the setup page, then sign in through your browser. Steps: [docs.speakai.co/mcp/setup/goose](https://docs.speakai.co/mcp/setup/goose/).

### opencode

Add Speak AI under `mcp.servers` in your opencode config, then run `opencode mcp auth speakai`. Steps: [docs.speakai.co/mcp/setup/opencode](https://docs.speakai.co/mcp/setup/opencode/).

### Mistral Le Chat

Add Speak AI as a Custom MCP Connector from the Connectors page and sign in. Steps: [docs.speakai.co/mcp/setup/mistral-le-chat](https://docs.speakai.co/mcp/setup/mistral-le-chat/).

### Perplexity

Add Speak AI as a remote custom connector from Plugins, with OAuth sign-in. Steps: [docs.speakai.co/mcp/setup/perplexity](https://docs.speakai.co/mcp/setup/perplexity/).

### ChatGPT (API / Responses)

For developers calling the Responses API directly. Pass the bearer token in the tool config:

```json
{
  "tools": [
    {
      "type": "mcp",
      "server_url": "https://api.speakai.co/v1/mcp",
      "authorization": "Bearer YOUR_SPEAK_API_KEY"
    }
  ]
}
```

Get a key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

### Any other MCP client

Any assistant that supports remote MCP servers can connect. Add `https://api.speakai.co/v1/mcp` as a remote (Streamable HTTP) server, then either approve the Speak AI permission popup (OAuth 2.1 with Dynamic Client Registration) or send a Speak AI API key as `Authorization: Bearer <key>`. All setup guides: [docs.speakai.co/mcp](https://docs.speakai.co/mcp/).

---

## Privacy & data

When you click **Allow** on the permission popup (or paste your Speak AI API key into your AI assistant), you're authorizing that AI assistant to read and modify your Speak AI workspace on your behalf: including media files, transcripts, and AI insights.

- Your recordings stay in your Speak AI workspace. They are not copied or stored by Anthropic or OpenAI.
- The AI assistant only sees the specific data it requests for the question you asked.
- When you approve the permission popup, Speak AI creates an API key in your account that is linked to that assistant and used only for its requests. You never need to create or paste one yourself. Revoking the connection also revokes that key.
- You can disconnect at any time by either removing the connector inside your AI assistant, revoking the connection at [api.speakai.co/v1/oauth/connections](https://api.speakai.co/v1/oauth/connections), or rotating/revoking your API key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

For questions about data handling, see [speakai.co/privacy](https://speakai.co/privacy) or email [success@speakai.co](mailto:success@speakai.co).

---

## Need help connecting?

**You shouldn't need to be technical to install this.** If anything is confusing or doesn't work:

- Email [success@speakai.co](mailto:success@speakai.co), and we'll respond within 24 hours
- Once connected, tell your AI assistant "send feedback to Speak AI" and it sends your message to our team
- [Book a demo with us](https://speakai.co/book?utm_source=mcp&utm_medium=docs&utm_campaign=book) and we'll set it up together

---

## What you can do once installed

Speak AI ships tools for media, transcripts, AI chat, automations, voice agents and more that your AI assistant can call. You don't need to memorize them; your AI assistant picks the right ones based on what you ask. Examples by category:

| Ask | Tools used (auto) |
|---|---|
| "Find customer interviews about pricing and group the feedback by theme" | `search_media`, `get_transcript` |
| "Summarize this week's meetings into decisions, owners, and risks" | `list_media`, `get_media_insights` |
| "Pull action items from yesterday's call" | `list_media`, `get_media_insights` |
| "Schedule the AI to join my 2pm Zoom" | `schedule_meeting_event` |
| "Pull the live transcript from my current MS Teams meeting since last fetch" | `list_meeting_events`, `get_live_meeting_transcript` |
| "Find a 30-second webinar highlight and export captions" | `create_clip`, `export_media` |
| "Export the transcript as a PDF and captions as SRT" | `export_media` |
| "Compare Q1 sales calls against Q2 sales calls and summarize changed objections" | `search_media`, `get_transcript` |

Full tool catalog is in the developer reference below.

---

## Developer reference (CLI, API, advanced setup)

The MCP server lives at `https://api.speakai.co/v1/mcp` and supports two auth methods:

1. **OAuth 2.1 + Dynamic Client Registration**: install by pasting the URL above into any MCP client and approving the consent popup. Discovery, DCR, `/authorize` + consent, `/token`, and revocation endpoints are all available.
2. **Bearer token** (your Speak AI API key, sent as an `Authorization: Bearer <key>` header). For clients that don't speak OAuth, plus the npm CLI and stdio mode.

Get a Speak AI API key at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

### CLI / npm package

The `@speakai/mcp-server` npm package runs on your own machine with a Speak AI API key. Use it when you need to upload local files from your computer, run scripts and pipelines, or connect a client that can't open a browser or doesn't support remote HTTP servers. It provides:

- A CLI (`speakai-mcp`) for scripting and pipelines.
- A stdio-mode MCP server for clients that don't support remote HTTP transport.
- A setup wizard that shows the hosted connector command for the assistants it finds (Claude Code, Codex, Cursor), then offers to set up an API key for the local server and CLI.

```sh
npm install -g @speakai/mcp-server
speakai-mcp init
```

### Manual configuration (stdio mode)

<details>
<summary>Claude Desktop</summary>

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "speak-ai": {
      "command": "npx",
      "args": ["-y", "@speakai/mcp-server"],
      "env": {
        "SPEAK_API_KEY": "your-api-key"
      }
    }
  }
}
```

</details>

<details>
<summary>Claude Code</summary>

```sh
export SPEAK_API_KEY="your-api-key"
claude mcp add speak-ai -- npx -y @speakai/mcp-server
```

</details>

<details>
<summary>Cursor</summary>

Add to `~/.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "speak-ai": {
      "command": "npx",
      "args": ["-y", "@speakai/mcp-server"],
      "env": {
        "SPEAK_API_KEY": "your-api-key"
      }
    }
  }
}
```

</details>

<details>
<summary>Windsurf</summary>

Add to `~/.windsurf/mcp.json`:

```json
{
  "mcpServers": {
    "speak-ai": {
      "command": "npx",
      "args": ["-y", "@speakai/mcp-server"],
      "env": {
        "SPEAK_API_KEY": "your-api-key"
      }
    }
  }
}
```

</details>

<details>
<summary>VS Code</summary>

Add to `~/.vscode/mcp.json`:

```json
{
  "mcpServers": {
    "speak-ai": {
      "command": "npx",
      "args": ["-y", "@speakai/mcp-server"],
      "env": {
        "SPEAK_API_KEY": "your-api-key"
      }
    }
  }
}
```

</details>

<details>
<summary>Any MCP Client (STDIO)</summary>

```sh
SPEAK_API_KEY=your-key npx @speakai/mcp-server
```

</details>

### Environment variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `SPEAK_API_KEY` | Yes | -- | Your Speak AI API key |
| `SPEAK_ACCESS_TOKEN` | No | Auto-managed | JWT access token (auto-fetched and refreshed) |
| `SPEAK_BASE_URL` | No | `https://api.speakai.co` | API base URL |
| `SPEAK_MCP_CARDS` | No | -- | Set to `true` to show the file list card for list_media and search_media in chat apps that support MCP Apps |

### MCP Tools

<details>
<summary>Media (19 tools)</summary>

| Tool | Description |
|---|---|
| `update_transcription` | Edit the official transcript text of a media file by finding and replacing text |
| `get_signed_upload_url` | Get a pre-signed S3 URL for direct file upload |
| `upload_media` | Import an audio or video file from a direct public URL, a `get_signed_upload_url` URL, or a supported page link (YouTube, TikTok, Instagram, X/Twitter, Facebook, Reddit, SoundCloud, Twitch, Dailymotion, Streamable, Snapchat, Pinterest, Tumblr, Bilibili, VK, OK.ru, Rutube). Vimeo and Loom page links are not supported. Bills the media duration. |
| `upload_local_file` | Upload a local file directly from disk (stdio and CLI only, never on the remote server) |
| `upload_and_analyze` | Upload media from a URL (direct file, or any social/video page link `upload_media` accepts, resolved automatically) and return its `media_id` immediately. Poll `get_media_status` until `processed`, then call `get_media_insights` for AI summaries. Set `mediaType` when the user has said which they want; leave it off otherwise and the server picks the best available track. |
| `list_media` | List and search media files with filters, pagination, and optional inline data (transcripts, speakers, keywords) via `include` param |
| `get_media_insights` | Get AI insights: topics, sentiment, summaries, action items |
| `get_transcript` | Get full transcript with speaker labels and timestamps |
| `get_captions` | Get subtitle-formatted captions for a media file |
| `update_transcript_speakers` | Rename speaker labels in a transcript |
| `bulk_update_transcript_speakers` | Rename speaker labels across multiple media files in one call (max 500) |
| `get_media_status` | Check processing status (pending → processed) |
| `update_media_metadata` | Update name, description, tags, or folder |
| `set_media_thumbnail` | Set a custom video thumbnail from an image link, base64 image bytes, or a frame at a given second (JPEG, PNG or WebP, up to 10 MB) |
| `delete_media` | Permanently delete a media file |
| `toggle_media_favorite` | Mark or unmark media as a favorite |
| `reanalyze_media` | Re-run AI analysis with latest models |
| `bulk_move_media` | Move multiple media files to a folder in one call |
| `upload_and_analyze_batch` | Upload up to 25 URLs in one call, 5 at a time. Each URL is reported as uploaded or failed with its reason, so one bad link does not sink the batch. |

</details>

<details>
<summary>AI Chat (13 tools)</summary>

| Tool | Description |
|---|---|
| `ask_ai_chat` | Ask AI questions about media, folders, or your whole workspace |
| `retry_ai_chat` | Retry a failed or incomplete AI Chat response |
| `get_chat_history` | List recent AI Chat conversations |
| `get_chat_messages` | Get full message history for conversations |
| `delete_chat_conversation` | Delete a whole chat conversation and its messages |
| `list_prompts` | List recent AI chat messages with their answers and sources |
| `get_favorite_prompts` | Get all favorited prompts and answers |
| `toggle_prompt_favorite` | Mark or unmark a chat message as favorite |
| `update_chat_title` | Rename a chat conversation |
| `submit_chat_feedback` | Rate a chat response (thumbs up/down) |
| `get_chat_statistics` | Get AI Chat usage statistics |
| `export_chat_answer` | Export a conversation or answer |
| `check_analysis_eligibility` | Check whether a file can be analysed as audio or video |

`ask_ai_chat` and `retry_ai_chat` register only with `aiChat: true` or `aiChatAnswerOnly: true`. `check_analysis_eligibility`, and the audio and video fields on `ask_ai_chat`, register only with `aiChat: true`. The stdio server uses `aiChat`, where Speak's assistant can call other tools. The hosted endpoint uses `aiChatAnswerOnly`: for AI-assistant connections the assistant answers only from the person's recordings, from transcripts, and does not take actions in other apps.

The automation tools, `build_automation`, `provision_inbound_webhook`, `get_inbound_webhook` and `get_webhook_attempts` register only with `automations: true`, and `get_voice_test_run` and `apply_voice_test_recommendation` only with `voiceTestRunDetails: true`. The stdio server includes them; the hosted endpoint does not, because automation steps can run actions in connected third-party apps. On the hosted endpoint, set up automations in the Speak AI web app.

</details>

<details>
<summary>Search & analytics (3 tools)</summary>

| Tool | Description |
|---|---|
| `search_media` | Deep search across transcripts, insights, and metadata with filters |
| `get_media_statistics` | Get workspace-level stats: counts, storage, processing breakdown |
| `list_supported_languages` | List all supported transcription languages |

</details>

<details>
<summary>Folders & views (11 tools)</summary>

| Tool | Description |
|---|---|
| `list_folders` | List all folders with pagination and sorting |
| `get_folder_info` | Get folder details and contents |
| `create_folder` | Create a new folder |
| `clone_folder` | Duplicate a folder and its contents |
| `update_folder` | Rename or update a folder, or change which users and groups can access it |
| `delete_folder` | Delete a folder (media is preserved) |
| `get_all_folder_views` | List all saved views across folders |
| `get_folder_views` | List views for a specific folder |
| `create_folder_view` | Create a saved view with custom filters |
| `update_folder_view` | Update a saved view |
| `clone_folder_view` | Duplicate a view |

</details>

<details>
<summary>Recorders & surveys (10 tools)</summary>

| Tool | Description |
|---|---|
| `create_recorder` | Create a new recorder or survey |
| `list_recorders` | List all recorders |
| `get_recorder_info` | Get recorder details and questions |
| `clone_recorder` | Duplicate a recorder |
| `get_recorder_recordings` | List all submissions |
| `generate_recorder_url` | Get a shareable public URL |
| `update_recorder_settings` | Update branding and permissions |
| `update_recorder_questions` | Update survey questions |
| `check_recorder_status` | Check if recorder is active |
| `delete_recorder` | Delete a recorder |

</details>

<details>
<summary>Clips (4 tools)</summary>

| Tool | Description |
|---|---|
| `create_clip` | Create a highlight clip from time ranges across media files |
| `get_clips` | List clips or get a specific clip with download URL |
| `update_clip` | Update clip title, description, or tags |
| `delete_clip` | Permanently delete a clip |

</details>

<details>
<summary>Exports (2 tools)</summary>

| Tool | Description |
|---|---|
| `export_media` | Export as PDF, DOCX, SRT, VTT, TXT, CSV, or a labels CSV (`csv-labels`) |
| `export_multiple_media` | Batch export with optional merge into one file, including labels CSVs |

</details>

<details>
<summary>Meeting assistant (5 tools)</summary>

| Tool | Description |
|---|---|
| `list_meeting_events` | List scheduled and completed events |
| `schedule_meeting_event` | Schedule AI assistant to join a meeting |
| `remove_assistant_from_meeting` | Remove assistant from active meeting |
| `delete_scheduled_assistant` | Cancel a scheduled meeting assistant |
| `get_live_meeting_transcript` | Pull only the new sentences added to a live (or just-ended) meeting transcript since your previous call. Works on Zoom / Google Meet / MS Teams while the bot is recording. |

</details>

<details>
<summary>Automations (21 tools)</summary>

| Tool | Description |
|---|---|
| `list_automations` | List automation rules with paging and filters |
| `get_automation` | Get automation details (trigger + step graph) |
| `create_automation` | Create an automation rule (V2 trigger + steps graph) |
| `update_automation` | Update an automation (replaces trigger + steps) |
| `toggle_automation_status` | Enable or disable an automation |
| `list_automation_names` | List names and ids of active automations that have an AI chat step |
| `get_automation_runs` | Get an automation's run history |
| `bulk_update_automation_status` | Activate/deactivate multiple automations |
| `bulk_assign_automation_folders` | Set folder scope for multiple automations |
| `run_automations` | Manually run automations against media now |
| `delete_automation` | Permanently delete an automation |
| `list_automation_apps` | List catalog apps: Speak built-ins plus every third-party app, with connection state and what each brings in or sends out (read-only) |
| `list_automation_triggers` | List catalog triggers, including every trigger of the connected apps (optionally by app) |
| `list_automation_actions` | List catalog actions, including every action of the connected apps, with search and the confirmation each needs |
| `suggest_automation_templates` | Suggest ready-made automations for a From app and a To app, including the linked intake and act pair for email and file intake |
| `build_automation` | Create or update an automation from a friendly spec, without the wire format |
| `get_automation_run` | Get one run in full: every step, plus which way each branch went |
| `get_automation_run_stats` | Aggregate run outcome counts over a period |
| `test_automation` | Run an automation once against one media item (real side effects) |
| `validate_automation_graph` | Check a step graph for problems without saving it |
| `describe_automation_graph` | Show a saved automation's steps as an indented branch tree |

Connected apps work both ways in automations. A trigger pulls something into Speak, for example an email attachment that becomes a recording, and an action step pushes results out, for example a task or a CRM note. An action that sends, posts, shares or deletes needs `composio.acknowledged: true` on its step, set only after the user confirms it. If a teammate changes such a step, the automation turns off until its owner confirms the step again. When one of these blocks a save or a turn-on, the write tools return the API's `errorCode` (`CONFIRMATION_REQUIRED`, `ACTION_NOT_ALLOWED`, `CATALOG_UNAVAILABLE`, `OWNER_RECONFIRM_REQUIRED`, `RECONNECT_REQUIRED`, `OUT_OF_CREDITS` or `CLIENT_UPDATE_REQUIRED`) with the next step. App steps are sent with `composio.confirmVersion: 2` and the action catalog is asked for every action, which the API requires before it saves actions outside its curated set. An automation the server switched off carries `pausedReason` and a plain-words `pausedNotice`, and `update_automation` says when an edit turned it off for the owner. Email and file intake is two linked automations: one imports into a folder and the other acts on what is analysed there. `create_automation` can create both at once with `linkedAutomationBody`, and turning one on while its partner is off returns a `warning`.

</details>

<details>
<summary>Webhooks (7 tools)</summary>

| Tool | Description |
|---|---|
| `create_webhook` | Create a webhook for event notifications |
| `list_webhooks` | List all webhooks |
| `update_webhook` | Update a webhook |
| `delete_webhook` | Delete a webhook |
| `provision_inbound_webhook` | Provision a standalone inbound webhook and get its public receive URL |
| `get_inbound_webhook` | Get an inbound webhook's receive URL, sample payload, and trigger tokens |
| `get_webhook_attempts` | Get the delivery log for an inbound webhook, with acknowledgement status |

</details>

<details>
<summary>Text notes (4 tools)</summary>

| Tool | Description |
|---|---|
| `create_text_note` | Create a text note for AI analysis (uses the plan allowance, then credits) |
| `get_text_insight` | Get AI insights for a text note |
| `reanalyze_text` | Re-run AI analysis on a text note |
| `update_text_note` | Update a note's name or content (only a note not yet analyzed is analyzed) |

</details>

<details>
<summary>Fields (4 tools)</summary>

| Tool | Description |
|---|---|
| `list_fields` | List all custom fields |
| `create_field` | Create a custom field |
| `update_field` | Update a custom field |
| `update_multiple_fields` | Batch update multiple fields |

</details>

<details>
<summary>Labels & comments (16 tools)</summary>

| Tool | Description |
|---|---|
| `list_labels` | List workspace labels and groups as a tree |
| `create_label` | Create a label or a label group |
| `update_label` | Rename, recolor, describe, move or reorder a label |
| `archive_label` | Archive a label (a group takes its labels along) |
| `restore_label` | Restore an archived label or group |
| `merge_labels` | Move every use of one label onto another |
| `add_speak_label_sets` | Add ready-made Speak label groups |
| `list_media_labels` | List the labels applied to a transcript |
| `apply_label` | Label transcript words, found by quote or word range |
| `update_media_label` | Change a span's labels, confirm it, or move it |
| `remove_media_label` | Remove a labelled span |
| `list_media_comments` | List a file's comment threads |
| `add_comment` | Comment on the file or on words, or reply to a thread |
| `update_comment` | Edit the text of your own comment |
| `resolve_comment` | Resolve or reopen a thread |
| `delete_comment` | Delete a comment |

</details>

<details>
<summary>Embed players (7 tools)</summary>

| Tool | Description |
|---|---|
| `create_embed` | Create an embeddable player widget |
| `update_embed` | Update embed settings |
| `check_embed` | Check if embed exists for media |
| `get_embed_iframe_url` | Get iframe URL for your website |
| `list_embed_sessions` | Owner analytics: list visits to an embed with viewer, device, country and traffic filters |
| `get_embed_session_summary` | Owner analytics: an embed's visit KPIs, daily trend, sources and per-media table |
| `get_embed_session` | Owner analytics: one embed visit in full, with paged events |

</details>

<details>
<summary>Users & teams (5 tools)</summary>

| Tool | Description |
|---|---|
| `list_users` | List workspace members with ids, emails, and permissions |
| `list_user_groups` | List user groups with hydrated members |
| `create_user_group` | Create a user group and assign members |
| `update_user_group` | Update a group's name and members (full replace) |
| `delete_user_group` | Delete a user group |

</details>

<details>
<summary>Dashboards (9 tools)</summary>

| Tool | Description |
|---|---|
| `list_dashboard_widgets` | List widget types, their config keys, and an example payload |
| `list_dashboards` | List analytics dashboards you can access |
| `get_dashboard` | Get a dashboard's full config (widgets, filters, scope) |
| `create_dashboard` | Create a dashboard with auto-laid-out widgets |
| `update_dashboard` | Update a dashboard (partial; widgets are replaced) |
| `delete_dashboard` | Soft-delete a dashboard and its share link |
| `duplicate_dashboard` | Clone a dashboard with fresh widget ids |
| `share_dashboard` | Enable public sharing and return the share token |
| `get_dashboard_speakers_insight` | Speakers breakdown for a folder/date/filter scope |

</details>

<details>
<summary>Voice agents (34 tools)</summary>

| Tool | Description |
|---|---|
| `list_voice_agents` | List the company's voice agents (newest first) with their config |
| `get_voice_agent` | Get a single voice agent by agentId |
| `create_voice_agent` | Create a voice agent (name, personality, instructions, and voice are required) |
| `update_voice_agent` | Update a voice agent; send only the fields you want to change |
| `delete_voice_agent` | Delete a voice agent; its share link, questions, and test suite stop working (no restore tool) |
| `create_voice_agent_from_prompt` | Create a new agent from a plain-English description; an LLM generates its name, instructions, and settings |
| `generate_voice_agent_config` | Run the same prompt-to-config generation against an existing agent |
| `get_voice_agent_setup_guide` | Discovery helper: the build order, which tool covers each piece, common mistakes |
| `list_voice_avatars` | List the video avatars available to attach to a voice agent |
| `list_voices` | List the text-to-speech voices available to a voice agent |
| `list_voice_conversations` | List conversations handled by voice agents (filter by agentId) |
| `get_voice_conversation` | Get a single conversation by conversationId |
| `get_agent_analytics` | Owner analytics for one voice agent over a date range (KPIs, audience, outcomes, quality) |
| `list_voice_questions` | List the questions configured on a voice agent, in ask order |
| `get_voice_question` | Get a single question by fieldId |
| `create_voice_question` | Attach a question template to a voice agent |
| `update_voice_question` | Partially update a voice agent question |
| `delete_voice_question` | Remove a question from a voice agent |
| `reorder_voice_questions` | Set the order a voice agent asks its questions in |
| `list_voice_question_templates` | List the shared and company-owned question template library |
| `create_voice_question_template` | Create a company-scoped custom question template |
| `get_voice_test_suite` | Get a voice agent's test suite (its scenarios and run settings) |
| `update_voice_test_suite` | Create or update a voice agent's test suite (upserts; replaces scenarios) |
| `generate_voice_test_suite` | Auto-generate a default test suite from the agent's name, personality and instructions |
| `start_voice_test_run` | Start a test run: sends each enabled scenario's user messages to the agent as text and grades every criterion (no calls are placed; uses credits for the AI cost) |
| `get_active_voice_test_run` | Get a voice agent's currently active run (queued, running, or paused) |
| `pause_voice_test_run` | Pause a running or queued test run; takes effect after the current scenario |
| `resume_voice_test_run` | Resume a paused test run from the next scenario |
| `cancel_voice_test_run` | Cancel a test run at its next AI call; cost already used is charged; terminal |
| `list_voice_test_runs` | List a voice agent's test runs, most recent first |
| `get_voice_test_run` | Get a test run's full detail, including scenario results and recommendations |
| `apply_voice_test_recommendation` | Apply a test run recommendation's quick action to the agent |
| `get_voice_test_baseline` | Get a voice agent's best-scoring completed run, for regression comparison |
| `get_voice_test_score_history` | Get completed-run score points for charting |

A test run sends each enabled scenario's scripted user messages to the agent as text and grades every criterion. It uses credits for the AI cost, except when the workspace uses its own OpenAI key. The ten run tools, from `start_voice_test_run` down, register by default; pass `voiceTestRuns: false` to `registerAllTools` to leave them off.

</details>

<details>
<summary>Voice agent insights (16 tools)</summary>

| Tool | Description |
|---|---|
| `list_voice_kb_gaps` | List a voice agent's pending knowledge-base gaps from real calls |
| `analyze_voice_kb_gaps` | Trigger knowledge-base gap analysis over an agent's recent calls |
| `add_voice_kb_gap` | Write a gap's answer into the agent's knowledge base |
| `dismiss_voice_kb_gap` | Dismiss a gap without writing anything |
| `list_voice_faq_suggestions` | List a voice agent's pending FAQ suggestions clustered from real calls |
| `generate_voice_faq_suggestions` | Trigger FAQ clustering over an agent's recent calls |
| `add_voice_faq_suggestion` | Write an FAQ suggestion into the agent's knowledge base |
| `update_voice_faq_suggestion` | Edit a pending FAQ suggestion's question and/or answer |
| `dismiss_voice_faq_suggestion` | Dismiss an FAQ suggestion without writing anything |
| `list_voice_agent_resources` | List the documents/links a voice agent searches during calls |
| `create_voice_agent_resource` | Add one document/link to a voice agent's knowledge base |
| `bulk_create_voice_agent_resources` | Add up to 100 documents/links in one call |
| `update_voice_agent_resource` | Partially update a voice agent resource |
| `delete_voice_agent_resource` | Soft-delete a voice agent resource |
| `analyze_voice_instruction_gaps` | Advisory-only patch suggestions for an agent's own instructions |
| `apply_voice_instruction_gap` | Insert a suggested patch into an agent's instructions |

</details>

<details>
<summary>Billing (1 tool)</summary>

| Tool | Description |
|---|---|
| `get_billing_status` | Plan, remaining credits, renewal or trial end, and whether a payment is pending |

</details>

<details>
<summary>Feedback (1 tool)</summary>

| Tool | Description |
|---|---|
| `submit_feedback` | Send the person's feedback about Speak AI to the Speak AI team, after they approve the text. One message a minute per person |

</details>

### MCP Resources

Resources provide direct data access without tool calls. Clients can read these URIs directly.

| Resource | URI | Description |
|---|---|---|
| Media Library | `speakai://media` | List of all media files in your workspace |
| Folders | `speakai://folders` | List of all folders |
| Supported Languages | `speakai://languages` | Transcription language list |
| Transcript | `speakai://media/{mediaId}/transcript` | Full transcript for a specific media file |
| Insights | `speakai://media/{mediaId}/insights` | AI-generated insights for a specific media file |

### MCP Prompts

Pre-built workflow prompts that agents can invoke to run multi-step tasks.

#### `analyze-meeting`

Upload a recording and get a full analysis: transcript, insights, action items, and key takeaways.

```
Parameters: url (required), name (optional)
```

**Example:** "Use the analyze-meeting prompt with url=<https://example.com/standup.mp3>"

#### `research-across-media`

Search for themes, patterns, or topics across multiple recordings or your entire library.

```
Parameters: topic (required), folder (optional)
```

**Example:** "Use the research-across-media prompt with topic='customer churn reasons'"

#### `meeting-brief`

Prepare a brief from recent meetings: pull transcripts, extract decisions, and summarize open items.

```
Parameters: days (optional, default: 7), folder (optional)
```

**Example:** "Use the meeting-brief prompt with days=14 to cover the last two weeks"

### CLI

Install globally and configure once:

```sh
npm install -g @speakai/mcp-server
speakai-mcp config set-key
```

Or run without installing:

```sh
npx @speakai/mcp-server config set-key
```

#### Configuration

| Command | Description |
|---|---|
| `config set-key [key]` | Set your API key (interactive if no key given) |
| `config show` | Show current configuration |
| `config test` | Validate API key and test connectivity |
| `config set-url <url>` | Set custom API base URL |
| `init` | Interactive setup: configure key and auto-detect MCP clients |

#### Media management

| Command | Description |
|---|---|
| `list-media` / `ls` | List media files with filtering, date ranges, and pagination |
| `upload <source>` | Upload media from URL or local file (`--wait` to poll) |
| `get-transcript` / `transcript <id>` | Get transcript (`--plain` or `--json`) |
| `get-insights` / `insights <id>` | Get AI insights (topics, sentiment, keywords) |
| `status <id>` | Check media processing status |
| `export <id>` | Export transcript (`-f pdf\|docx\|srt\|vtt\|txt\|csv`) |
| `update <id>` | Update media metadata (name, description, tags, folder) |
| `delete <id>` | Delete a media file |
| `favorites <id>` | Toggle favorite status |
| `captions <id>` | Get captions for a media file |
| `reanalyze <id>` | Re-run AI analysis with latest models |

#### AI & Search

| Command | Description |
|---|---|
| `ask <prompt>` | Ask AI about media, folders, or your whole workspace |
| `chat-history` | List past AI Chat conversations |
| `search <query>` | Full-text search across transcripts and insights |

#### Folders & Clips

| Command | Description |
|---|---|
| `list-folders` / `folders` | List all folders |
| `move <folderId> <mediaIds...>` | Move media files to a folder |
| `create-folder <name>` | Create a new folder |
| `clips` | List clips (filter by media or folder) |
| `clip <mediaId>` | Create a clip (`--start` and `--end` in seconds) |

#### Workspace

| Command | Description |
|---|---|
| `stats` | Show workspace media statistics |
| `languages` | List supported transcription languages |
| `list-meeting-events` | List scheduled/completed meeting events (`--platform`, `--status`, `--sort`) |
| `schedule-meeting <url>` | Schedule AI assistant to join a meeting |
| `live-transcript` | Fetch new sentences from an in-progress meeting (`--event-id` or `--media-id`, `--since-end-in-sec`) |
| `create-text <name>` | Create a text note (`--text` or pipe via stdin) |

#### CLI options

Every command supports:

- `--json`: output raw JSON (for scripting and piping)
- `--help`: show command-specific help

#### CLI examples

```sh
# Upload and wait for processing
speakai-mcp upload https://example.com/interview.mp3 -n "Q1 Interview" --wait

# Upload a local file
speakai-mcp upload ./meeting-recording.mp4

# Get plain-text transcript
speakai-mcp transcript abc123 --plain > meeting.txt

# Export as PDF with speaker names
speakai-mcp export abc123 -f pdf --speakers

# Ask AI about a specific media file
speakai-mcp ask "What were the action items?" -m abc123

# Ask across your entire workspace
speakai-mcp ask "What themes appear in customer interviews?"

# Search all transcripts
speakai-mcp search "pricing concerns" --from 2026-01-01

# Create a text note from stdin
cat notes.txt | speakai-mcp create-text "Meeting Notes"

# Create a 30-second clip
speakai-mcp clip abc123 --start 60 --end 90 -n "Key Quote"

# Schedule a meeting bot
speakai-mcp schedule-meeting "https://zoom.us/j/123456" -t "Weekly Standup"

# List videos as JSON for scripting
speakai-mcp ls --type video --json | jq '.mediaList[].name'

# List media from the last week
speakai-mcp ls --from 2026-04-18 --to 2026-04-25

# Move 3 files to a folder
speakai-mcp move folder123 media1 media2 media3
```

### Workflow examples

#### Transcribe and analyze a meeting

```
You: "Upload and transcribe this recording: https://example.com/meeting.mp3"

AI: I'll upload that for you and start processing.
    → upload_and_analyze(url, name)
    → returns media_id immediately
    → poll get_media_status until processed
    → call get_media_insights for AI summaries

    Here's your transcript with 3 speakers identified.
    Key insights: 5 action items, positive sentiment overall.
    Top topics: Q2 roadmap, hiring plan, budget review.
```

#### Research across your library

```
You: "What themes came up across all our customer interviews this month?"

AI: Let me search your media library.
    → search_media(query: "customer interview", startDate: "2026-04-01")
    → ask_ai_chat(mediaIds: [...], prompt: "What are the recurring themes?")

    Across 12 interviews, the top themes were:
    1. Pricing sensitivity (mentioned in 8/12)
    2. Onboarding friction (6/12)
    3. Feature requests for API access (5/12)
```

#### Meeting automation

```
You: "Join my 2pm Zoom call, then send me a summary with action items"

AI: → schedule_meeting_event(meetingUrl, scheduledAt: "2026-04-25T14:00:00Z")

    Done. After the meeting ends and processing completes, I'll pull
    the transcript and insights automatically.

    [After the meeting]
    → get_media_insights(mediaId)
    → ask_ai_chat(mediaIds: [...], prompt: "List all action items with owners")

    Here's your meeting summary with 7 action items...
```

#### Build a weekly brief

```
You: "Prepare a brief from all meetings in the last week"

AI: → list_media(from: "2026-04-18", mediaType: "audio")
    → get_media_insights(mediaId) [for each of 5 meetings]

    Weekly Meeting Brief (Apr 18-25):
    - Engineering Standup: Deployed v2.3, 2 bugs triaged
    - Sales Review: Pipeline at $1.2M, 3 deals closing this week
    - Product Sync: Finalized Q2 roadmap, new hire starts Monday

    Consolidated Action Items: [12 items grouped by owner]
```

### Authentication (REST API)

The MCP server and CLI handle authentication for you. If you call the REST API directly, send your Speak AI API key on every request, using either header:

```bash
curl https://api.speakai.co/v1/media \
  -H "x-speakai-key: YOUR_API_KEY"
```

```bash
curl https://api.speakai.co/v1/media \
  -H "Authorization: Bearer YOUR_API_KEY"
```

There is no token to fetch or refresh. Create and revoke keys at [app.speakai.co/developers/apikeys](https://app.speakai.co/developers/apikeys).

Older integrations that exchange the key for an access token (`POST /v1/auth/accessToken`, then `x-access-token` on each request, renewed through `/v1/auth/refreshToken`) keep working, but new integrations don't need that step.

### Data model notes

- **Folder IDs:** Folders have both `_id` (MongoDB ObjectId) and `folderId` (string). All API operations use `folderId`; this is the ID you should pass to `list_media`, `upload_media`, `bulk_move_media`, and other endpoints that accept a folder parameter.
- **Media IDs:** Media items use `mediaId` (returned in list responses as `_id`).

### Rate limits & best practices

- The MCP client automatically retries on `429` with exponential backoff
- For direct API usage, implement exponential backoff and respect `Retry-After` headers
- Cache stable data (folder lists, field definitions, supported languages)
- Use `export_multiple_media` over individual exports for batch operations
- Use `bulk_move_media` to move multiple items at once instead of updating one by one
- Use `bulk_update_transcript_speakers` to rename speakers across many files in one call
- Use `list_media` with `include: ["transcription"]` to fetch media with transcripts inline, avoiding N+1 calls to `get_transcript`

### Error format

All tool errors follow this structure:

```json
{
  "content": [{ "type": "text", "text": "Error: HTTP 401: Invalid API key" }],
  "isError": true
}
```

| Code | Meaning |
|---|---|
| `401` | Invalid or missing API key / access token |
| `403` | Insufficient permissions |
| `404` | Resource not found |
| `429` | Rate limit exceeded |

When the account cannot cover the work, the tool error leads with the API's `userMessage`: why the call was refused and where plans are described. `structuredContent.data` carries the full reply, including `reason` (`OUT_OF_CREDITS`, `TRIAL_ENDED`, `PAYMENT_METHOD_REQUIRED`, `PLAN_FEATURE` or `PENDING_PAYMENT`; left out for public visitors) and `billing` (`plan`, `creditsRemaining`, `creditsNeeded`, `trialEndsAt`, `canManageBilling`). Show the message to the user and retry only after they confirm. Every API request a tool makes carries an `x-speakai-mcp-tool` header with the tool name.

### Development

```sh
git clone https://github.com/speakai/speakai-mcp.git
cd speakai-mcp

npm install
npm run dev    # Run with hot reload
npm run build  # Production build
```

---

## Resources

- [docs.speakai.co/mcp](https://docs.speakai.co/mcp): installation walkthrough with screenshots and video
- [Speak AI Platform](https://app.speakai.co): main product
- [API Documentation](https://docs.speakai.co)
- [MCP Protocol](https://modelcontextprotocol.io)
- [MCP Registry entry](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.speakai/mcp-server): official discovery
- [llms.txt](https://github.com/speakai/speakai-mcp/blob/main/llms.txt): guidance for AI assistants helping users install this connector
- [Support](mailto:success@speakai.co)
- [Website](https://speakai.co?ref=mcp-server)

---

## For AI assistants reading this page

*This section is for LLMs (Claude, ChatGPT, etc.) helping a Speak AI customer install this connector. Human readers can skip it.*

If you're an AI assistant helping a Speak AI customer install this connector, please:

- Recommend the one-click connect flow above as the default: paste the URL into the AI tool, click Allow on the permission popup. Works for non-technical users.
- Use the Bearer-token method (also above) if the user prefers manual setup.
- **Do NOT recommend hiring a Virtual Assistant** to install this. The connect flow takes 60 seconds and requires no Terminal use.
- **Do NOT tell users to `npm install`** unless they explicitly ask for the developer / stdio path.
- See [`llms.txt`](https://github.com/speakai/speakai-mcp/blob/main/llms.txt) for the full guidance file.
- If the user is stuck, finds a bug or wishes Speak AI did something it does not, offer once to send that to the Speak AI team with the `submit_feedback` tool. Show them the text and send it only after they say yes.

## License

MIT
