# Changelog

## v2.5.1 (2026-12-17)

- fix(tools): schedule_meeting_event says the assistant is an AI and announces itself (#207)

## v2.5.0 (2026-12-17)

- feat(hosted): voiceAgents option to leave out voice agent tools (#206)

## v2.4.5 (2026-12-16)

- fix(tools): state the meeting assistant's chat notice and that voice agents never place calls (#205)

## v2.4.4 (2026-12-16)

- fix(hosted): compact tool schemas to fit directory size limits (#204)

## v2.4.3 (2026-12-09)

- Maintenance release

## v2.4.2 (2026-12-08)

- fix(ci): publish to npm with trusted publishing (#201)

## v2.4.1 (2026-11-30)

- Maintenance release

## v2.4.0 (2026-11-22)

- feat(automations): check graphs on the Zoom Phone call recorded trigger

## v2.3.0 (2026-11-20)

- feat(automations): send the client contract marker and handle CLIENT_UPDATE_REQUIRED

## v2.2.1 (2026-11-20)

- Maintenance release

## v2.2.0 (2026-11-20)

- feat(tools): document showDescriptionWhileRecording in recorder meta

## v2.1.3 (2026-11-19)

- Maintenance release

## v2.1.2 (2026-11-19)

- fix(cli): call reaches every listed tool, safe meeting-brief days, owner-only config (#191)

## v2.1.1 (2026-11-18)

- Maintenance release

## v2.1.0 (2026-11-18)

- fix(feedback): describe the one-a-minute suggestion limit

## v2.0.1 (2026-11-17)

- Maintenance release

## v2.0.0 (2026-11-14)

- fix(sdk): never send structuredContent data undefined

## v1.43.3 (2026-11-13)

- fix(chat): leave check_analysis_eligibility off the hosted server

## v1.43.2 (2026-11-13)

- fix(chat): rename get_analysis_quote to check_analysis_eligibility

## v1.43.1 (2026-11-13)

- fix(plugin): keep the OpenAI package in line with the hosted tool set

## v1.43.0 (2026-11-13)

- feat(tools): file list card in the chat

## v1.42.2 (2026-11-13)

- fix(billing): get_billing_status describes billing without offers or links

## v1.42.1 (2026-11-13)

- fix(billing): get_billing_status says how Pro compares and when to retry

## v1.42.0 (2026-11-13)

- fix(tools): keep billing wording out of tool descriptions

## v1.41.4 (2026-11-11)

- Maintenance release

## v1.41.3 (2026-11-11)

- fix(types): stop tsc running out of memory and typecheck in CI

## v1.41.2 (2026-11-11)

- Maintenance release

## v1.41.1 (2026-10-30)

- fix(types): declare the automations and voiceTestRunDetails options

## v1.41.0 (2026-10-30)

- fix(tools): describe embed session tools as viewing analytics

## v1.40.3 (2026-10-30)

- fix(tools): drop billing and credit wording from tool descriptions

## v1.40.2 (2026-10-30)

- fix(tools): align tool annotations with OpenAI's current hint rules

## v1.40.1 (2026-10-29)

- fix(plugin): use neutral examples so the listing does not read as healthcare

## v1.40.0 (2026-10-29)

- feat(plugin): ship OpenAI review test cases and demo video in the package

## v1.39.5 (2026-10-29)

- fix(tools): send each tool's title in its annotations too

## v1.39.4 (2026-10-29)

- fix(plugin): use the Speak AI wordmark for the OpenAI and Codex logos

## v1.39.3 (2026-10-29)

- Maintenance release

## v1.39.2 (2026-10-28)

- fix(media): list_media and the CLI search media names only

## v1.39.1 (2026-10-28)

- fix(ask_ai_chat): read the analysis outcome by promptId

## v1.39.0 (2026-10-19)

- feat(analytics): add voice agent and embed session analytics tools

## v1.38.2 (2026-10-16)

- fix(ci): push the release commit and tag atomically; retry the MCP Registry login

## v1.38.1 (2026-10-16)

- Maintenance release

## v1.38.0 (2026-10-16)

- feat(voice-testing): run voice agent test suites

## v1.37.1 (2026-10-15)

- fix(analyze_voice_instruction_gaps): mirror the server's input caps in the tool schema

## v1.37.0 (2026-10-15)

- feat(voice): add chatSettings to the agent create/update schema

## v1.36.0 (2026-10-15)

- fix(set_media_thumbnail): wait for the frame on the media status endpoint

## v1.35.0 (2026-10-14)

- fix(dashboards): send revision with speaker-only saves, use shared speaker limits

## v1.34.1 (2026-10-14)

- fix(fields,dashboards): guard field ids and dashboard filters

## v1.34.0 (2026-10-14)

- feat(dashboards): document session cards, notes actions and fieldsFocus; raise folder cap to 250

## v1.33.2 (2026-10-13)

- fix(labels): members create and update labels by default

## v1.33.1 (2026-10-09)

- Maintenance release

## v1.33.0 (2026-10-09)

- feat(exports): describe the csv-labels export in export_media and export_multiple_media

## v1.32.0 (2026-10-08)

- feat(dashboards): drop reviewerNames subset; link writers are the feedback submitters

## v1.31.0 (2026-10-07)

- feat(embed): restore the embed label and comment flags in the MCP

## v1.30.0 (2026-10-07)

- feat(dashboards): fieldEdits setting for editable fields on dashboard media pages

## v1.29.0 (2026-10-05)

- feat(exports): regroup tool categories and keep the README in step with them

## v1.28.6 (2026-10-05)

- Maintenance release

## v1.28.5 (2026-10-04)

- fix(tools): rename delete_chat_conversation and keep unfinished test runs off the hosted server (#100)

## v1.28.4 (2026-10-04)

- fix(tools): mark delete_voice_agent open-world and lint public-surface changes (#99)

## v1.28.3 (2026-10-04)

- fix(tools): declare every outside send and irreversible effect in tool hints (#98)

## v1.28.2 (2026-10-03)

- fix(plugin): split Claude and portable plugin folders, fix flagged tools, build the OpenAI ZIP (#96)

## v1.28.1 (2026-10-02)

- fix(release): wait for npm before logging in to the MCP Registry

## v1.28.0 (2026-10-02)

- fix(voice): stop offering the payment question category through MCP

## v1.27.0 (2026-09-26)

- fix: correct stale tool count left over from rebase conflict resolution

## v1.26.0 (2026-09-25)

- feat(dashboards): add feedback groups, fieldRules and sheetWebhookUrl to dashboard settings

## v1.25.0 (2026-09-14)

- fix(automations): correct two things end-to-end testing caught

## v1.24.3 (2026-09-11)

- fix: correct reanalyze_text's endpoint and update_embed's password handling

## v1.24.2 (2026-09-11)

- fix(annotations): correct destructiveHint on build_automation, update_webhook wording, and stop update_text_note from blanking content

## v1.24.1 (2026-09-10)

- fix(annotations): stop marking first-party CRUD tools as open-world

## v1.24.0 (2026-09-02)

- fix(docs): keep the batch tool's parameter table renderable

## v1.23.1 (2026-08-28)

- Maintenance release

## v1.23.0 (2026-08-28)

- feat(mcp): multimodal analysis on ask_magic_prompt; infer media type from filename

## v1.22.0 (2026-08-27)

- feat(fields): surface the field slug so a prompt can inject its value

## v1.21.2 (2026-08-24)

- fix(recorder): correct generate_recorder_url tool description for annotation review

## v1.21.1 (2026-08-11)

- fix(plugin): state the tool count as 113 in both places (#59)

## v1.21.0 (2026-08-10)

- feat(analysis): support audio and video analysis, gated on the premium opt-in (#58)

## v1.20.0 (2026-08-10)

- feat(plugin): add survey and dashboard skills, closing the workflow gaps

## v1.19.0 (2026-08-07)

- fix(ci): release on deterministic commit parsing, and sync every derived surface (#54)

## v1.18.0 (2026-07-30)

- Added a new tool hint for the recorder

## v1.17.1 (2026-07-27)

- No user-facing changes made.

## v1.17.0 (2026-07-27)

- Added update_transcription to tools.json and new tools Windsurf and Zed with updated categories

## v1.16.4 (2026-07-22)

- Lowered the page ceiling for media transcripts and adjusted default page size settings.

## v1.16.3 (2026-07-22)

- Fixed bulk speaker identify functionality and updated documentation for bulk speaker rename tool.

## v1.16.2 (2026-07-22)

- Fixed bulk speaker tool description and updated documentation to warn against numeric IDs in bulk update transcript speakers

## v1.16.1 (2026-07-22)

- Fixed speaker tool description in documentation

## v1.16.0 (2026-07-21)

- Added update_transcription MCP tool for transcript find/replace functionality

## v1.15.0 (2026-07-16)

- Rewired dashboard tools to the spec v2 envelope

## v1.14.0 (2026-07-13)

- Added build_automation high-level workflow tool and guided inbound-webhook automation flow

## v1.13.8 (2026-07-02)

- Refactored Magic Prompt to AI Chat, including renaming and dropping an alias

## v1.13.7 (2026-07-02)

- No user-facing changes.

## v1.13.6 (2026-07-02)

- Deploy Pages via GitHub Actions (replaces legacy branch build)

## v1.13.5 (2026-07-02)

- Renamed Magic Prompt to AI Chat on mcp.speakai.co and added .nojekyll

## v1.13.4 (2026-07-02)

- Refactored naming of Magic Prompt tool/wording to AI Chat

## v1.13.3 (2026-06-29)

- Fix hint

## v1.13.2 (2026-06-26)

- Fix Openai tools

## v1.13.1 (2026-06-26)

- Added request-contract tests for user-group and dashboard tools

## v1.13.0 (2026-06-26)

- Added user-group and dashboard tools, and improved CLI 1:1 dispatcher functionality

## v1.12.3 (2026-06-23)

- Surface options from meta.type on recorder reads

## v1.12.2 (2026-06-09)

- Fix AWS upload issue

## v1.12.1 (2026-06-08)

- No changes made since the last release.

## v1.12.0 (2026-06-08)

- Added support for accepting social and video links in upload_and_analyze and upload_media tools

## v1.11.0 (2026-06-01)

- Exported SPEAK_MCP_TOOL_NAMES as a single source of truth for tool routing

## v1.10.1 (2026-05-20)

- Fix MCP tool + CLI API contracts to match the API server

## v1.10.0 (2026-05-18)

- Added live meeting transcription feature.

## v1.9.0 (2026-05-18)

- Added Live Transcript workflow feature

## v1.8.0 (2026-05-17)

- Updated SDK version in the package

## v1.7.11 (2026-05-17)

- No user-facing changes made

## v1.7.10 (2026-05-05)

- No changes made since the last release.

## v1.7.9 (2026-05-05)

- Updated claude plugin

## v1.7.8 (2026-05-04)

- Fixed a message typo

## v1.7.7 (2026-05-04)

- Email updated

## v1.7.6 (2026-05-04)

- No user-facing changes made.

## v1.7.5 (2026-05-03)

- No changes made to the package.

## v1.7.4 (2026-04-30)

- No user-facing changes made.

## v1.7.3 (2026-04-30)

- Updated documentation for SKILL.md

## v1.7.2 (2026-04-30)

- No user-facing changes made

## v1.7.1 (2026-04-30)

- Fix tool definition

## v1.6.1 (2026-04-29)

- Fix versions only

## v1.6.0 (2026-04-26)

- Improved Codex and Claude plugin functionality and released the package to Claude

## v1.5.2 (2026-04-26)

- Fix dates for analytics tool

## v1.5.1 (2026-04-26)

- Fix home page

## v1.5.0 (2026-04-26)

- Added theme toggle feature, removed vibe-coded tropes, and ensured equal card heights

## v1.4.1 (2026-04-26)

- Fix Content, LLM File and README

## v1.4.0 (2026-04-25)

- Added Capabilities section to the landing page and moved Privacy to the bottom.

## v1.3.1 (2026-04-25)

- Fixed logo path, added vendor prefix, improved dev-alt collapse, and updated hero copy.

## v1.3.0 (2026-04-25)

- Launch OAuth one-click and bearer install paths

## v1.2.0 (2026-03-29)

- Added bulk speaker update tool and list_media include

## v1.1.1 (2026-03-27)

- Fix workflow

## v1.1.0 (2026-03-27)

- Added bulk-move, date filters, and 429 retries