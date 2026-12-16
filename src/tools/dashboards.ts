import { McpServer } from "@modelcontextprotocol/server";
import { AxiosInstance } from "axios";
import { z } from "zod";
import {
  DASHBOARD_PROFILE_DESCRIPTION_MAX,
  DASHBOARD_PROFILE_ENTRIES_MAX,
  DASHBOARD_PROFILE_GROUPS_MAX,
  DASHBOARD_PROFILE_ID_PATTERN,
  DASHBOARD_PROFILE_IMAGE_KEY_MAX,
  DASHBOARD_PROFILE_IMAGE_MAX_BYTES,
  DASHBOARD_PROFILE_IMAGE_SHAPES,
  DASHBOARD_PROFILE_IMAGE_TYPES,
  DASHBOARD_PROFILE_LABEL_MAX,
  DASHBOARD_PROFILE_LINK_MAX,
  DASHBOARD_PROFILE_NAME_MAX,
  DashboardCommentsMode,
  DashboardLabelsMode,
  FilterOperator,
  MAX_DASHBOARD_LABEL_GROUPS,
  PUBLIC_ID_PATTERN,
} from "@speakai/shared";
import { registerSpeakTool, fieldIdSchema, SHARED_DASHBOARD_CACHE_NOTE, type CompactToolVariant } from "./_helpers.js";
import { speakClient, formatAxiosError } from "../client.js";
import {
  WIDGET_TYPES,
  DATE_RANGE_PRESETS,
  WIDGET_CATALOG,
  SPEC_VOCABULARY,
  DESIGN_RULES,
  DASHBOARD_EXAMPLES,
  SECTION_ICON_DESCRIPTION,
  buildDashboardWidgets,
  type WidgetInput,
  type SectionInput,
} from "./dashboard-widgets.js";

export const MAX_DASHBOARD_SOURCE_FOLDERS = 250;

// Analytics dashboards (the API server's dashboards module, mounted at /v1/dashboards).
// `dashboardId` everywhere is the string business id (returned by list/get/create),
// NOT the Mongo _id. Writes use the dashboard spec envelope: the request body is
// { spec: { title, description?, source, dateRange, sections, widgets, revision? },
//   icon?, assignTo?, filters?, isDefault? } — validated server-side against the
// shared @speakai/shared dashboard-spec zod schema (strict shapes; unknown keys 400).

const FILTER_LIST_DESCRIPTION =
  "Fixed pre-filter applied to every widget on the dashboard (not a filter bar viewers can change). " +
  "filters.filterList is an array of { fieldName: field id, fieldOperator: \"include\", fieldValue: string[] (1 or more), " +
  "fieldCondition? }; a media file shows only when that field holds one of the values. Shared links apply " +
  "include filters only. Other keys pass through but only filterList is enforced.";

// Ergonomic widget spec — the MCP assigns ids and computes the grid layout the
// same way the UI does; you pick the type (and optionally title/config/binding).
const widgetInputSchema = z.object({
  type: z.enum(WIDGET_TYPES as unknown as [string, ...string[]]).describe(
    "Widget type: narrative | stat-cards | metric-chart | table | comparison | " +
      "field-distribution | sentiment-trend | themes | people | team-activity | notes | chat-history",
  ),
  id: z
    .string()
    .max(64)
    .optional()
    .describe(
      "Optional explicit widget id (kebab-case). Required if you reference the widget from sections[].widgetIds; auto-generated otherwise.",
    ),
  title: z.string().min(1).max(40).optional().describe("Widget title, max 40 chars (defaults to a per-type label)"),
  config: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      "Per-type config (STRICT — unknown keys are rejected). metric-chart: mark (line|bar|area|donut|stacked-bar) + " +
        "metric + groupBy/series + thresholds; table: rowsAre + columns [{header, field|metric}] (+ display: cards and card for session cards); stat-cards: tiles; " +
        "field-distribution: fieldName+measure+chartType (required); narrative: focus; notes: content (+ actions for buttons); " +
        "chat-history: limit (optional, past conversations to list, 1-100, default 25). " +
        "Call list_dashboard_widgets for the full per-type vocabulary + metric/filter grammar. " +
        "Omit for a sensible valid default (except field-distribution, which needs fieldName).",
    ),
  binding: z
    .record(z.string(), z.unknown())
    .optional()
    .describe(
      "Per-widget scope override: { source?, dateRange?: {preset}, filter? }. Omit any key to inherit the dashboard's value.",
    ),
  layout: z
    .object({
      x: z.number().int().min(0).max(11),
      y: z.number().int().min(0).max(200),
      w: z.number().int().min(1).max(12),
      h: z.number().int().min(1).max(40),
    })
    .optional()
    .describe(
      "Explicit 12-column grid position. Omit to auto-place two-per-row like the UI. " +
        "Widgets must not overlap within a section group.",
    ),
});

const sectionInputSchema = z.object({
  id: z.string().min(1).max(64).describe("Section id (kebab-case)"),
  title: z.string().min(1).max(24).describe("Section title, max 24 chars"),
  icon: z.string().min(1).max(40).describe(SECTION_ICON_DESCRIPTION),
  widgetIds: z
    .array(z.string().max(64))
    .max(24)
    .describe("Widget ids in this section — must match explicit `id`s set on widgets[]"),
});

export const sourceInputSchema = z
  .object({
    type: z.enum(["folders", "team", "workspace"]).describe(
      "folders = specific folder ids; team = the caller's team scope; workspace = everything accessible",
    ),
    folderIds: z
      .array(z.string().min(1).max(64))
      .min(1)
      .max(MAX_DASHBOARD_SOURCE_FOLDERS)
      .optional()
      .describe(`Folder ids (1-${MAX_DASHBOARD_SOURCE_FOLDERS}) — required when type is "folders", forbidden otherwise`),
  })
  .describe(
    'Data source: {type:"folders", folderIds:[...]} | {type:"team"} | {type:"workspace"}',
  );

const dateRangeInputSchema = z
  .object({
    preset: z
      .enum(DATE_RANGE_PRESETS as unknown as [string, ...string[]])
      .describe("One of: last7days | last30days | last3months | yearToDate | allTime"),
  })
  .describe("Date range — strict preset only, no free-form start/end dates");

// Fields shared by create and update writes (metadata that lives OUTSIDE the spec).
const settingsFieldIds = z.array(fieldIdSchema);

// Rules an agent must follow when writing dashboard viewer settings. Shared by the
// settings field description and the create/update tool descriptions.
const SETTINGS_RULES =
  "Do not pass settings unless the user explicitly asks to change this dashboard's viewer settings. " +
  "Saving fields, feedback or fieldEdits moves that dashboard onto the settings flow immediately: its media " +
  "pages use these groups and this Feedback setup from then on. " +
  "Each section (fields, feedback, fieldEdits, labels, comments, profiles) replaces that whole section " +
  "when sent; a section left out keeps its saved value. Call get_dashboard first and " +
  "resend every key of the section you change; a key left out resets to its default. " +
  "Get field ids from list_fields. Ids that are not the company's fields are dropped when saving and returned " +
  "in droppedFieldIds. " +
  "When feedback.isEnabled is true, pass a non-empty feedback.fieldIds (score fields) rather than leaving it empty. " +
  "Only set feedback.sheetWebhookUrl when the user gives the Apps Script URL. " +
  "fieldEdits.fieldIds may list only fields that have allowed values (the server rejects any other field with " +
  "a 400) and that the dashboard's media pages show; pass an empty fieldIds to turn field editing off. " +
  "Labels and comments on the shared link are off until the user asks to turn them on. " +
  "Mode 'apply' (labels) or 'reply' (comments) lets a link viewer write as one of the dashboard's feedback " +
  "submitter names (feedback.submitters, even while feedback itself is off), or as another typed name only " +
  "when feedback.allowOtherSubmitter is true. Anyone holding the share link can pick any of those names, " +
  "because the link has no sign-in (an accepted risk; every entry is marked as made via this dashboard), so " +
  "confirm the names with the user before saving a write mode. With no submitter names nobody can write. " +
  "Label groups that are not active refuse the whole save with a 400 rather than being dropped. " +
  "Saving only settings.profiles does not move media pages onto the settings flow. " +
  `settings.profiles is a list of up to ${DASHBOARD_PROFILE_GROUPS_MAX} groups, one per custom field (a field may appear only once), ` +
  "each with a label (for example Speakers or Products) and entries that give a value of that field a name, image, " +
  "description and link. Entry names must equal that field's values (trim, case-insensitive), and a name or id listed " +
  "twice in a group is rejected with a 400; they are matched by display string, so renaming a value in the media " +
  "fields orphans its profile. Names, descriptions, links and images are PUBLIC to anyone with the dashboard link: " +
  "write plain text only, no HTML, and confirm the descriptions and links with the user before saving. " +
  "This MCP cannot upload images: leave imageKey out, or pass one copied unchanged from get_dashboard. " +
  `To add an image over the API, POST it (multipart, ${DASHBOARD_PROFILE_IMAGE_TYPES.map((type) => type.replace("image/", "").toUpperCase()).join("/")}, ` +
  `max ${DASHBOARD_PROFILE_IMAGE_MAX_BYTES / (1024 * 1024)} MB) to /v1/dashboards/:dashboardId/profile-image and use the returned imageKey.`;

// Mirrors the server validator. Each section is optional and replaces only itself when sent.
const dashboardSettingsSchema = z
  .object({
    fields: z
      .object({
        includeIds: settingsFieldIds.describe(
          "Field ids a viewer sees on each media page opened from this shared dashboard, in this order. " +
            "Private fields are shown when listed. Empty shows only the company's public fields.",
        ),
        groups: z
          .array(
            z.object({
              key: z.string().min(1),
              label: z.string().min(1),
              fieldIds: settingsFieldIds.min(1),
            }),
          )
          .describe("Pills on the media page Fields tab, each listing the field ids it shows. Empty means no pills."),
        orderIds: settingsFieldIds
          .optional()
          .describe(
            "Used only when includeIds is empty: these fields show first, in this order, then every other " +
              "public field. Does not change which fields are visible.",
          ),
      })
      .optional(),
    feedback: z
      .object({
        isEnabled: z.boolean().describe("Show the Feedback button on media pages opened from this shared dashboard"),
        fieldIds: settingsFieldIds.describe(
          "Fields a reviewer gives feedback on. Empty means every field the media page shows.",
        ),
        submitters: z
          .array(z.string().min(1))
          .describe("Names a reviewer picks from. Empty lets them type their own name."),
        removeReasons: z
          .array(z.string().min(1))
          .describe("Reasons for removing a call from scoring. Empty hides that option."),
        reviewScope: z
          .enum(["dashboard", "company"])
          .optional()
          .describe(
            "'dashboard' (default) lists and reviews only this dashboard's feedback; 'company' lists every " +
              "dashboard's feedback in the company. Use 'company' only on a manager dashboard, never on a personal one.",
          ),
        allowOtherSubmitter: z
          .boolean()
          .optional()
          .describe("Lets a reviewer type a name that is not in submitters."),
        groups: z
          .array(
            z.object({
              key: z.string().min(1),
              label: z.string().min(1),
              fieldIds: settingsFieldIds.min(1),
            }),
          )
          .optional()
          .describe(
            "Pills in the Feedback dialog, each listing feedback field ids in order. Leave out to reuse fields.groups.",
          ),
        fieldRules: z
          .record(
            z.string(),
            z.object({
              label: z.string().optional(),
              min: z.number().optional(),
              max: z.number().optional(),
            }),
          )
          .optional()
          .describe(
            "Per feedback field: a short row label and the allowed score range, used for both the reviewer's " +
              "score and the approver's score.",
          ),
        sheetWebhookUrl: z
          .string()
          .optional()
          .describe(
            "External Google Apps Script web app URL. Speak posts one row per Feedback submission (call date, " +
              "media link, scores, submitter name, notes) to it. Only https://script.google.com/macros/s/<id>/exec " +
              "addresses are called; other values are saved but never called. Never shown to viewers.",
          ),
      })
      .optional(),
    fieldEdits: z
      .object({
        fieldIds: settingsFieldIds
          .max(50)
          .describe(
            "Custom fields that people on the Feedback name list (feedback.submitters, with allowOtherSubmitter) " +
              "may edit in an \"Edit fields\" tab on media pages opened from this shared dashboard, in tab order. " +
              "Only fields that have allowed values (others return a 400) and that the media page shows " +
              "(fields.includeIds, or the company's public fields when it is empty); others are ignored on the page. " +
              "Max 50 unique ids. Empty turns field editing off.",
          ),
      })
      .optional(),
    labels: z
      .object({
        isEnabled: z.boolean().describe("Show labels on media pages opened from this shared dashboard"),
        mode: z
          .nativeEnum(DashboardLabelsMode)
          .describe("'view' shows labels read-only; 'apply' also lets a viewer, as a reviewer name, add and remove labels"),
        labelGroupIds: z
          .array(z.string().regex(PUBLIC_ID_PATTERN, "Expected a label id"))
          .max(MAX_DASHBOARD_LABEL_GROUPS)
          .describe(
            "Label groups the link shows and offers (unique, at most 100). Empty means every active label. " +
              "Get group ids from list_labels (items with isGroup true).",
          ),
      })
      .optional(),
    comments: z
      .object({
        isEnabled: z.boolean().describe("Show comments on media pages opened from this shared dashboard"),
        mode: z
          .nativeEnum(DashboardCommentsMode)
          .describe("'view' shows comments read-only; 'reply' also lets a viewer, as a reviewer name, comment and reply"),
      })
      .optional(),
    profiles: z
      .array(
        z.object({
          fieldId: fieldIdSchema.describe(
            "Custom field id whose values the entries describe (from list_fields); each field at most once",
          ),
          label: z
            .string()
            .trim()
            .min(1)
            .max(DASHBOARD_PROFILE_LABEL_MAX)
            .describe(`Group label shown on the dashboard, 1-${DASHBOARD_PROFILE_LABEL_MAX} chars (for example Speakers)`),
          imageShape: z
            .enum(DASHBOARD_PROFILE_IMAGE_SHAPES)
            .optional()
            .describe(`How entry images are cropped: ${DASHBOARD_PROFILE_IMAGE_SHAPES.join(" or ")}`),
          entries: z
            .array(
              z.object({
                id: z
                  .string()
                  .regex(DASHBOARD_PROFILE_ID_PATTERN, "Profile id is lowercase letters, digits and hyphens, max 64 chars")
                  .optional()
                  .describe("Entry id (lowercase slug, unique in the group); leave out for a new entry and the server generates one"),
                name: z
                  .string()
                  .trim()
                  .min(1)
                  .max(DASHBOARD_PROFILE_NAME_MAX)
                  .describe(`Entry name, 1-${DASHBOARD_PROFILE_NAME_MAX} chars; must equal a value of the group's field (trim, case-insensitive) and be unique within the group`),
                imageKey: z
                  .string()
                  .min(1)
                  .max(DASHBOARD_PROFILE_IMAGE_KEY_MAX)
                  .optional()
                  .describe(
                    "S3 URI of an image in Speak's own bucket, set by the in-app image upload. Only pass a value " +
                      "copied from get_dashboard; this MCP cannot upload images.",
                  ),
                description: z
                  .string()
                  .max(DASHBOARD_PROFILE_DESCRIPTION_MAX)
                  .optional()
                  .describe(
                    `Plain-text description, max ${DASHBOARD_PROFILE_DESCRIPTION_MAX} chars, no HTML. Public to anyone with the dashboard link.`,
                  ),
                link: z
                  .string()
                  .trim()
                  .url()
                  .max(DASHBOARD_PROFILE_LINK_MAX)
                  .refine((value) => /^https?:\/\//i.test(value), "Link must be an http or https URL")
                  .optional()
                  .describe(`Optional http or https URL, max ${DASHBOARD_PROFILE_LINK_MAX} chars. Public to anyone with the dashboard link.`),
              }),
            )
            .max(DASHBOARD_PROFILE_ENTRIES_MAX)
            .describe(`Up to ${DASHBOARD_PROFILE_ENTRIES_MAX} entries. Empty removes every entry of the group.`),
        }),
      )
      .max(DASHBOARD_PROFILE_GROUPS_MAX)
      .refine(
        (groups) => new Set(groups.map((group) => group.fieldId)).size === groups.length,
        "Each field can have only one profile group",
      )
      .optional()
      .describe(
        `Profile groups (up to ${DASHBOARD_PROFILE_GROUPS_MAX}, one per field) shown on the shared dashboard. ` +
          "Replaces the whole list when sent; an empty list removes every group. Public to anyone with the link; plain text only.",
      ),
  })
  .describe(
    "Viewer settings for media pages opened from this dashboard's share link: which fields show, how the " +
      "Fields tab groups them, the Feedback button, which fields Feedback submitters may edit, labels and " +
      "comments with the reviewer names (feedback submitters) who may write them, and profile groups. " +
      SETTINGS_RULES,
  );

const metadataFields = {
  icon: z.string().max(200).optional().describe("Icon identifier"),
  assignTo: z
    .array(z.string())
    .max(100)
    .optional()
    .describe("User ids, or group ids in the \"<groupId> (G)\" convention, to share view access with"),
  filters: z
    .object({
      filterList: z
        .array(
          z.object({
            fieldName: fieldIdSchema,
            fieldOperator: z.literal(FilterOperator.INCLUDE),
            fieldValue: z.array(z.string().min(1).max(500)).min(1),
            fieldCondition: z.string().max(50).optional(),
          }),
        )
        .optional(),
    })
    .passthrough()
    .optional()
    .describe(FILTER_LIST_DESCRIPTION),
  isDefault: z
    .boolean()
    .optional()
    .describe("Make this the owner's default dashboard. Setting true clears the default flag on the owner's other dashboards"),
  settings: dashboardSettingsSchema.optional(),
} as const;

// Fields that make up the spec envelope body.
const specFields = {
  description: z.string().max(280).optional().describe("Dashboard description, max 280 chars"),
  source: sourceInputSchema.optional(),
  dateRange: dateRangeInputSchema.optional(),
  sections: z
    .array(sectionInputSchema)
    .max(12)
    .optional()
    .describe(
      "Optional named widget groups (tabs). Each references widgets by their explicit ids; " +
        "widgets in no section form the implicit Overview group.",
    ),
  widgets: z
    .array(widgetInputSchema)
    .max(24)
    .optional()
    .describe(
      "Widgets to place on the dashboard, in order (max 24). The MCP assigns ids and computes a tidy " +
        "two-per-row grid layout matching the Speak UI unless you pass explicit id/layout.",
    ),
} as const;

// Compact-schema servers (the hosted server) advertise the nested inputs below as plain objects to stay within
// directory size and nesting limits. The full schemas above still validate every call; list_dashboard_widgets
// returns the settings rules and schema as settingsGuide.
const COMPACT_SETTINGS_NOTE =
  " Viewer settings (the settings input): call list_dashboard_widgets first and follow its settingsGuide " +
  "(rules and the full schema). Do not pass settings unless the user explicitly asks to change viewer settings.";

const compactDashboardFields = {
  sections: z
    .array(z.record(z.string(), z.unknown()))
    .max(12)
    .optional()
    .describe("Optional named widget groups (tabs): [{ id, title (max 24), icon, widgetIds }]. Widgets in no section form the Overview group."),
  widgets: z
    .array(z.record(z.string(), z.unknown()))
    .max(24)
    .optional()
    .describe(
      "Widgets in order (max 24): [{ type, id?, title?, config?, binding?, layout?: {x,y,w,h} }]. " +
        "Call list_dashboard_widgets for types, config vocabulary and examples.",
    ),
  filters: z.record(z.string(), z.unknown()).optional().describe(FILTER_LIST_DESCRIPTION),
  settings: z
    .record(z.string(), z.unknown())
    .optional()
    .describe("Viewer settings for the dashboard's share link. Follow settingsGuide from list_dashboard_widgets."),
} as const;

const CREATE_DASHBOARD_DESCRIPTION =
  "Create an analytics dashboard. Only `title` is required — source defaults to the whole " +
  "workspace and dateRange to last30days. Add widgets by listing their types (the MCP assigns ids and " +
  "lays them out automatically), scope with source ({type:\"folders\",folderIds} | {type:\"team\"} | " +
  "{type:\"workspace\"}) and dateRange ({preset}), and optionally group widgets into sections. " +
  "Design guidance: lead with a narrative widget as the first widget; group sections by the QUESTION " +
  "they answer, not by widget type; don't pad — every widget earns its place (aim for 4-16 widgets on " +
  "a full build); if something can't be expressed by the widget catalog, put it in a narrative " +
  "widget's focus instead of faking it. Call list_dashboard_widgets first for the widget catalog, " +
  "config vocabulary, design rules, and full examples. " +
  "Creating a dashboard does not share it publicly; only share_dashboard creates a public link. " +
  "If settings.feedback.sheetWebhookUrl is set, each Feedback submission made on the shared dashboard " +
  "is posted to that external Google Apps Script URL. " +
  SHARED_DASHBOARD_CACHE_NOTE;

const UPDATE_DASHBOARD_DESCRIPTION =
  "Update a dashboard. Two modes. (1) Metadata-only: pass just icon/assignTo/filters/isDefault/settings, with no " +
  "spec fields and no revision, except that saving settings.profiles also needs the `revision` from " +
  "get_dashboard (a stale one returns a 409). (2) Spec update: pass the FULL spec — title, source, dateRange, " +
  "sections, widgets — plus `revision`. Widgets and sections are REPLACED, not merged, so call " +
  "get_dashboard first and resend everything you want to keep. `revision` is the optimistic-concurrency " +
  "token from get_dashboard/list_dashboards: the server accepts the write only if it still matches, " +
  "then increments it. A 409 conflict means another writer saved first — re-fetch with get_dashboard, " +
  "rebuild your changes on the fresh spec, and retry with the new revision. " +
  "If settings.feedback.sheetWebhookUrl is set, each Feedback submission made on the shared dashboard " +
  "is posted to that external Google Apps Script URL. " +
  SHARED_DASHBOARD_CACHE_NOTE;

const createDashboardShape = {
  title: z.string().min(1).max(60).describe("Dashboard name, max 60 chars (the only required field)"),
  ...specFields,
  ...metadataFields,
};

const updateDashboardShape = {
  dashboardId: z.string().min(1).describe("Dashboard business id"),
  title: z
    .string()
    .min(1)
    .max(60)
    .optional()
    .describe("Dashboard name — required (with revision) when updating the spec"),
  revision: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe(
      "The revision loaded from get_dashboard. Required for spec updates and for saving settings.profiles; " +
        "mismatch returns a 409 conflict.",
    ),
  ...specFields,
  ...metadataFields,
};

const compactCreateDashboard: CompactToolVariant = {
  inputSchema: { ...createDashboardShape, ...compactDashboardFields },
  description: CREATE_DASHBOARD_DESCRIPTION + COMPACT_SETTINGS_NOTE,
};
const compactUpdateDashboard: CompactToolVariant = {
  inputSchema: { ...updateDashboardShape, ...compactDashboardFields },
  description: UPDATE_DASHBOARD_DESCRIPTION + COMPACT_SETTINGS_NOTE,
};

interface SpecFieldValues {
  title?: string;
  description?: string;
  source?: { type: "folders" | "team" | "workspace"; folderIds?: string[] };
  dateRange?: { preset: string };
  sections?: SectionInput[];
  widgets?: WidgetInput[];
}

// Normalize the discriminated source shape: folderIds only travels with type "folders".
function buildSource(source: NonNullable<SpecFieldValues["source"]>): Record<string, unknown> {
  if (source.type === "folders") {
    if (!source.folderIds?.length) {
      throw new Error(`source.type "folders" requires source.folderIds (1-${MAX_DASHBOARD_SOURCE_FOLDERS} folder ids)`);
    }
    return { type: "folders", folderIds: source.folderIds };
  }
  return { type: source.type };
}

// Assemble the spec envelope from tool inputs (widgets materialised with
// ids + layout). `revision` is appended by the update path only.
function buildSpec(input: SpecFieldValues & { title: string }): Record<string, unknown> {
  const sections = input.sections ?? [];
  const spec: Record<string, unknown> = {
    title: input.title,
    source: buildSource(input.source ?? { type: "workspace" }),
    dateRange: input.dateRange ?? { preset: "last30days" },
    sections,
    widgets: buildDashboardWidgets(input.widgets ?? [], sections),
  };
  if (input.description !== undefined) spec.description = input.description;
  return spec;
}

function pickMetadata(body: {
  icon?: string;
  assignTo?: string[];
  filters?: Record<string, unknown>;
  isDefault?: boolean;
  settings?: z.infer<typeof dashboardSettingsSchema>;
}): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (body.icon !== undefined) out.icon = body.icon;
  if (body.assignTo !== undefined) out.assignTo = body.assignTo;
  if (body.filters !== undefined) out.filters = body.filters;
  if (body.isDefault !== undefined) out.isDefault = body.isDefault;
  if (body.settings !== undefined) out.settings = body.settings;
  return out;
}

const SPEAKERS_FILTER_SCHEMA = {
  folderScope: z.array(z.string().max(100)).max(100).optional().describe("Folder ids to scope to"),
  startDate: z.string().optional().describe("ISO start date"),
  endDate: z.string().optional().describe("ISO end date"),
  filterList: z
    .array(
      z.object({
        fieldName: z.string().max(100),
        fieldOperator: z.string().max(50).optional(),
        fieldValue: z.array(z.string().max(500)).optional(),
        fieldCondition: z.string().max(50).optional(),
      }),
    )
    .max(20)
    .optional()
    .describe("Field filter rules"),
} as const;

export function register(server: McpServer, client?: AxiosInstance): void {
  const api = client ?? speakClient;

  registerSpeakTool(server,
    "list_dashboards",
    "List all analytics dashboards the caller can access, including share state and each dashboard's " +
      "current `revision` (needed for update_dashboard).",
    {},
    {
      title: "List Dashboards",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async () => {
      try {
        const result = await api.get("/v1/dashboards");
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
    "get_dashboard",
    "Get a single dashboard's full spec: title, description, source, date range, sections, widgets, " +
      "and the current `revision` (pass that revision back to update_dashboard). Saved viewer settings, " +
      "including settings.profiles groups (fieldId, label, imageShape, and entries with id, name, description, link, imageKey, and a signed imageUrl preview that is ignored if sent back), are included when the server returns them.",
    {
      dashboardId: z
        .string()
        .min(1)
        .describe("Dashboard business id (the dashboardId field from list_dashboards, not the Mongo _id)"),
    },
    {
      title: "Get Dashboard",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async ({ dashboardId }) => {
      try {
        const result = await api.get(`/v1/dashboards/${dashboardId}`);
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
    "list_dashboard_widgets",
    "Discovery + how-to helper for building and customizing dashboards. Returns every widget " +
      "type with what it shows and the exact strict `config` shape it accepts, the shared vocabulary " +
      "(metric grammar, groupBy, per-widget binding, filters, thresholds, sources, date-range presets, " +
      "sections), design rules for composing a dashboard that reads well, two complete worked example " +
      "payloads, and tips for managing dashboards. Call this before create_dashboard / update_dashboard.",
    {},
    {
      title: "List Dashboard Widgets",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async () => {
      const data = {
        widgets: WIDGET_CATALOG,
        vocabulary: SPEC_VOCABULARY,
        designRules: DESIGN_RULES,
        notes: [
          "Pass widgets to create_dashboard as a simple ordered list; ids and grid layout are computed for you.",
          "Widget configs are STRICT: unknown keys are rejected. Metrics reference custom fields by NAME (list_fields), not id.",
          "field-distribution requires config.fieldName; most other widgets render on valid defaults with no config.",
          "team-activity is only valid when the dashboard source (or the widget's binding.source) is {type:\"team\"}.",
          "To group widgets into sections, give each sectioned widget an explicit kebab-case `id` and reference those ids in sections[].widgetIds.",
        ],
        managing: [
          "To edit an existing dashboard, call get_dashboard, modify the widgets/sections, and send the FULL spec to " +
            "update_dashboard including the `revision` you loaded (widgets are replaced, not merged).",
          "To start from a working layout, duplicate_dashboard a good one, then update_dashboard to tweak it.",
          "share_dashboard returns a public token; chain it after the dashboard is built.",
        ],
        examples: DASHBOARD_EXAMPLES,
        settingsGuide: {
          rules: SETTINGS_RULES,
          schema: z.toJSONSchema(dashboardSettingsSchema, { unrepresentable: "any" }),
        },
      };
      return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
    }
  );

  registerSpeakTool(server,
    "create_dashboard",
    CREATE_DASHBOARD_DESCRIPTION + " Viewer settings (the settings input): " + SETTINGS_RULES,
    createDashboardShape,
    {
      title: "Create Dashboard",
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: true,
    },
    async ({ title, description, source, dateRange, sections, widgets, ...metadata }) => {
      try {
        const body = {
          spec: buildSpec({
            title,
            description,
            source: source as SpecFieldValues["source"],
            dateRange: dateRange as SpecFieldValues["dateRange"],
            sections: sections as SectionInput[] | undefined,
            widgets: widgets as WidgetInput[] | undefined,
          }),
          ...pickMetadata(metadata),
        };
        const result = await api.post("/v1/dashboards", body);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    },
    undefined,
    compactCreateDashboard,
  );

  registerSpeakTool(server,
    "update_dashboard",
    UPDATE_DASHBOARD_DESCRIPTION + " Viewer settings (the settings input): " + SETTINGS_RULES,
    updateDashboardShape,
    {
      title: "Update Dashboard",
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: false,
      openWorldHint: true,
    },
    async ({ dashboardId, title, revision, description, source, dateRange, sections, widgets, ...metadata }) => {
      try {
        const specTouched =
          title !== undefined ||
          description !== undefined ||
          source !== undefined ||
          dateRange !== undefined ||
          sections !== undefined ||
          widgets !== undefined;

        const body: Record<string, unknown> = pickMetadata(metadata);

        if (specTouched) {
          if (title === undefined || revision === undefined) {
            throw new Error(
              "Spec updates replace the whole spec: call get_dashboard first, then pass the FULL spec " +
                "(title, source, dateRange, sections, widgets) together with the loaded `revision`.",
            );
          }
          body.spec = {
            ...buildSpec({
              title,
              description,
              source: source as SpecFieldValues["source"],
              dateRange: dateRange as SpecFieldValues["dateRange"],
              sections: sections as SectionInput[] | undefined,
              widgets: widgets as WidgetInput[] | undefined,
            }),
            revision,
          };
        }

        if (!specTouched && metadata.settings?.profiles !== undefined) {
          if (revision === undefined) {
            throw new Error(
              "Saving settings.profiles can delete replaced images, so pass the `revision` loaded from get_dashboard.",
            );
          }
          body.revision = revision;
        }

        if (Object.keys(body).length === 0) {
          throw new Error("Nothing to update: pass spec fields (with revision) or metadata fields.");
        }

        const result = await api.put(`/v1/dashboards/${dashboardId}`, body);
        return {
          content: [{ type: "text", text: JSON.stringify(result.data, null, 2) }],
        };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Error: ${formatAxiosError(err)}` }],
          isError: true,
        };
      }
    },
    undefined,
    compactUpdateDashboard,
  );

  registerSpeakTool(server,
    "delete_dashboard",
    "Soft-delete a dashboard. This also deactivates its public share link.",
    {
      dashboardId: z.string().min(1).describe("Dashboard business id to delete"),
    },
    {
      title: "Delete Dashboard",
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
    async ({ dashboardId }) => {
      try {
        const result = await api.delete(`/v1/dashboards/${dashboardId}`);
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
    "duplicate_dashboard",
    "Clone an existing dashboard into a new dashboard owned by the caller. The copy keeps the source's widgets " +
      "(same widget ids), sections, filters, and viewer settings, gets a \"<name> (copy)\" title, has no shared " +
      "users and no public link, and starts at revision 0. Edit it afterwards with update_dashboard.",
    {
      dashboardId: z.string().min(1).describe("Source dashboard business id to clone"),
    },
    {
      title: "Duplicate Dashboard",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false,
    },
    async ({ dashboardId }) => {
      try {
        const result = await api.post(`/v1/dashboards/${dashboardId}/duplicate`, {});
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
    "share_dashboard",
    "Enable public sharing for a dashboard and return its share token + embed id. WARNING: by default the public link resolves with no passphrase, so anyone with the token can view the dashboard data until an owner sets one.",
    {
      dashboardId: z.string().min(1).describe("Dashboard business id to share"),
    },
    {
      title: "Share Dashboard",
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true,
    },
    async ({ dashboardId }) => {
      try {
        const result = await api.put(`/v1/dashboards/${dashboardId}/share`, {});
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
    "get_dashboard_speakers_insight",
    "Compute a speakers breakdown for a given folder scope, date range, and field filters. Standalone analytics — does not require a dashboard to exist.",
    SPEAKERS_FILTER_SCHEMA,
    {
      title: "Get Dashboard Speakers Insight",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    async (body) => {
      try {
        const result = await api.post("/v1/dashboards/insights/speakers", body);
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
}
