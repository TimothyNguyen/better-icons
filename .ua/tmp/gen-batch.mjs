import fs from "node:fs";
import path from "node:path";

const nodes = [];
const edges = [];

const file = (p, type, name_, summary, tags, complexity) =>
  nodes.push({
    id: `${type}:${p}`,
    type,
    name: name_,
    filePath: p,
    summary,
    tags,
    complexity,
  });

const fn = (p, name_, summary, tags, complexity, lineRange) =>
  nodes.push({
    id: `function:${p}:${name_}`,
    type: "function",
    name: name_,
    filePath: p,
    lineRange,
    summary,
    tags,
    complexity,
  });

const cls = (p, name_, summary, tags, complexity, lineRange) =>
  nodes.push({
    id: `class:${p}:${name_}`,
    type: "class",
    name: name_,
    filePath: p,
    lineRange,
    summary,
    tags,
    complexity,
  });

const ep = (p, name_, summary, tags, complexity, lineRange) =>
  nodes.push({
    id: `endpoint:${p}:${name_}`,
    type: "endpoint",
    name: name_,
    filePath: p,
    lineRange,
    summary,
    tags,
    complexity,
  });

const concept = (name_, summary, tags) =>
  nodes.push({
    id: `concept:${name_}`,
    type: "concept",
    name: name_,
    summary,
    tags,
    complexity: "moderate",
  });

const edge = (source, target, type, weight, description) =>
  edges.push({
    source,
    target,
    type,
    direction: "forward",
    weight,
    ...(description ? { description } : {}),
  });

const contains = (p, childId) => edge(`${p}`, childId, "contains", 1.0);
const calls = (a, b, d) => edge(a, b, "calls", 0.8, d);
const importEdge = (a, b) => edge(a, b, "imports", 0.7);

// ── File-level nodes ──────────────────────────────────────────────────────

file(
  "src/index.ts",
  "file",
  "CLI entry point",
  "Commander program that registers the setup, config, search, get and hidden serve commands and falls back to starting the MCP server.",
  ["cli", "entry-point", "commander"],
  "simple",
);
file(
  "src/server.ts",
  "file",
  "MCP server",
  "Registers eleven Model Context Protocol tools over stdio and dispatches them to the Iconify API, preferences store and project sync helpers.",
  ["mcp", "server", "tools"],
  "complex",
);
file(
  "src/icon-utils.ts",
  "file",
  "Icon utilities",
  "Resolves icon aliases, builds sized SVG markup and sorts search results by style or learned collection preferences.",
  ["svg", "iconify", "utilities"],
  "moderate",
);
file(
  "src/memory.ts",
  "file",
  "Preferences store",
  "Persists per-collection usage counts and recent icon history under ~/.better-icons/preferences.json with atomic writes.",
  ["persistence", "preferences", "history"],
  "moderate",
);
file(
  "src/project-sync.ts",
  "file",
  "Project icon sync",
  "Generates framework-specific icon components and appends them to an existing icons file while reporting existing entries.",
  ["codegen", "filesystem", "framework"],
  "complex",
);
file(
  "src/agents.ts",
  "file",
  "Agent registry",
  "Describes the MCP config file location and detection state for each supported coding agent and builds its server entry.",
  ["configuration", "agents", "installer"],
  "moderate",
);
file(
  "src/utils.ts",
  "file",
  "JSON and path helpers",
  "Reads and writes JSON config files safely and shortens absolute paths for terminal display.",
  ["filesystem", "json", "utilities"],
  "simple",
);
file(
  "src/types.ts",
  "file",
  "Shared types",
  "Declares the MCP config, agent config, install result and Iconify API response interfaces used across the CLI.",
  ["types", "contracts"],
  "simple",
);
file(
  "src/constants.ts",
  "file",
  "Constants",
  "Exports the package name and version from package.json plus the Iconify API base URL.",
  ["constants", "configuration"],
  "simple",
);
file(
  "src/commands/index.ts",
  "file",
  "Command barrel",
  "Re-exports the four command handlers consumed by the CLI entry point.",
  ["barrel", "cli"],
  "simple",
);
file(
  "src/commands/setup.ts",
  "file",
  "Setup command",
  "Interactive wizard that picks a config scope and agents, then merges the better-icons MCP server entry into each config file.",
  ["cli", "wizard", "installer"],
  "complex",
);
file(
  "src/commands/config.ts",
  "file",
  "Config command",
  "Prints ready-to-paste MCP server JSON for standard agents and OpenCode plus known config file locations.",
  ["cli", "configuration", "help"],
  "simple",
);
file(
  "src/commands/search.ts",
  "file",
  "Search command",
  "Queries the Iconify search API, prints linked results or downloads matching icons as SVG files.",
  ["cli", "search", "download"],
  "moderate",
);
file(
  "src/commands/get.ts",
  "file",
  "Get command",
  "Fetches one icon, renders its SVG and prints raw markup or a JSON object with dimensions.",
  ["cli", "svg", "iconify"],
  "simple",
);
file(
  "src/agents.test.ts",
  "file",
  "Agent registry tests",
  "Bun tests asserting the agent config list, path conventions and generated MCP server config shapes.",
  ["test", "agents", "configuration"],
  "simple",
);
file(
  "src/icon-utils.test.ts",
  "file",
  "Icon utility tests",
  "Bun tests covering alias resolution depth, viewBox and fill handling in buildSvg, and style preference sorting.",
  ["test", "svg", "sorting"],
  "moderate",
);
file(
  ".github/workflows/release.yml",
  "pipeline",
  "Release workflow",
  "Tag-triggered GitHub Actions pipeline that writes release notes, builds with Bun and publishes to npm with a computed dist-tag.",
  ["ci", "release", "npm", "github-actions"],
  "moderate",
);
file(
  "package.json",
  "config",
  "Package manifest",
  "Declares the better-icons binary, Bun build and test scripts, and the MCP SDK, Commander, Chalk and Clack dependencies.",
  ["manifest", "dependencies", "build"],
  "simple",
);
file(
  "tsconfig.json",
  "config",
  "TypeScript config",
  "Compiler options for the Bun/Node ESM TypeScript sources.",
  ["typescript", "compiler"],
  "simple",
);
file(
  "README.md",
  "document",
  "README",
  "Usage guide covering installation, MCP client configuration, CLI search and get examples, and tool descriptions.",
  ["documentation", "usage"],
  "moderate",
);
file(
  "skills/SKILL.md",
  "document",
  "Agent skill guide",
  "Skill instructions that teach an agent when and how to call the icon search, get and sync tools.",
  ["documentation", "agent-skill"],
  "simple",
);

// ── Symbols: agents.ts ────────────────────────────────────────────────────

fn("src/agents.ts", "getClaudeCodeConfigPath", "Prefers ~/.claude.json for native installs and falls back to ~/.claude/settings.json.", ["paths", "claude"], "simple", [11, 21]);
fn("src/agents.ts", "isClaudeCodeDetected", "Reports whether either Claude Code config location exists.", ["detection", "claude"], "simple", [26, 28]);
fn("src/agents.ts", "getAgentConfigs", "Builds the Cursor, Claude Code, OpenCode, Windsurf, VS Code and Antigravity config descriptors with detection flags.", ["agents", "paths"], "moderate", [30, 78]);
fn("src/agents.ts", "getMcpServerConfig", "Returns the npx-based mcpServers entry used by most agents.", ["configuration", "mcp"], "simple", [80, 87]);
fn("src/agents.ts", "getOpenCodeMcpConfig", "Returns the local-command mcp entry OpenCode expects.", ["configuration", "opencode"], "simple", [89, 97]);

// ── Symbols: types.ts ─────────────────────────────────────────────────────

cls("src/types.ts", "McpConfig", "Shape of agent config files with mcpServers and mcp server maps.", ["types", "mcp"], "simple", [1, 15]);
cls("src/types.ts", "AgentConfig", "Descriptor with display name, global and project config paths plus detection flag.", ["types", "agents"], "simple", [17, 23]);
cls("src/types.ts", "InstallResult", "Per-agent outcome with success flag, path and optional error text.", ["types", "installer"], "simple", [27, 32]);
cls("src/types.ts", "IconifySearchResult", "Iconify search response with icon IDs, totals and collection counts.", ["types", "iconify"], "simple", [34, 40]);
cls("src/types.ts", "IconifyCollection", "Collection metadata including name, icon total, author, license and category.", ["types", "iconify"], "simple", [42, 51]);

// ── Symbols: utils.ts ─────────────────────────────────────────────────────

fn("src/utils.ts", "shortenPath", "Rewrites absolute paths relative to the working directory or home directory.", ["paths", "formatting"], "simple", [6, 16]);
fn("src/utils.ts", "readJsonFile", "Parses a JSON config file and returns an empty object when it is missing or invalid.", ["json", "filesystem"], "simple", [18, 27]);
fn("src/utils.ts", "writeJsonFile", "Creates parent directories and writes formatted JSON with a trailing newline.", ["json", "filesystem"], "simple", [29, 35]);

// ── Symbols: memory.ts ────────────────────────────────────────────────────

cls("src/memory.ts", "CollectionUsage", "Usage counter and last-used timestamp for one collection prefix.", ["types", "preferences"], "simple", [5, 8]);
cls("src/memory.ts", "IconHistoryEntry", "One recently retrieved icon with its ISO timestamp.", ["types", "history"], "simple", [10, 13]);
cls("src/memory.ts", "Preferences", "Root preferences document holding collection usage and recent history.", ["types", "preferences"], "simple", [17, 20]);
cls("src/memory.ts", "IconFramework", "Union of supported component targets: react, vue, svelte, solid and svg.", ["types", "framework"], "simple", [15, 15]);
fn("src/memory.ts", "getPreferencesPath", "Resolves ~/.better-icons/preferences.json.", ["paths", "preferences"], "simple", [29, 31]);
fn("src/memory.ts", "loadPreferences", "Reads and validates the preferences file, falling back to empty defaults.", ["persistence", "json"], "simple", [33, 50]);
fn("src/memory.ts", "savePreferences", "Writes preferences through a temp file and atomic rename, cleaning up on failure.", ["persistence", "atomic-write"], "moderate", [56, 80]);
fn("src/memory.ts", "trackUsage", "Increments a collection counter, updates recent history and retries the atomic save up to three times.", ["persistence", "usage"], "moderate", [86, 120]);
fn("src/memory.ts", "getPreferredCollections", "Returns collection prefixes ordered by descending usage count.", ["preferences", "sorting"], "simple", [122, 128]);
fn("src/memory.ts", "getRecentIcons", "Returns up to the requested number of recent history entries.", ["history"], "simple", [130, 133]);
fn("src/memory.ts", "clearPreferences", "Resets usage counts and history by saving empty defaults.", ["preferences", "reset"], "simple", [135, 137]);

// ── Symbols: icon-utils.ts ────────────────────────────────────────────────

cls("src/icon-utils.ts", "IconData", "Raw icon body plus optional width, height and offsets.", ["types", "iconify"], "simple", [1, 7]);
cls("src/icon-utils.ts", "IconSet", "Iconify collection payload with icon bodies, aliases and default dimensions.", ["types", "iconify"], "simple", [9, 14]);
fn("src/icon-utils.ts", "resolveIconAlias", "Walks alias parents up to ten levels so an alias name resolves to a concrete icon.", ["aliases", "iconify"], "simple", [20, 31]);
fn("src/icon-utils.ts", "applyFillToBody", "Injects a fill attribute into shape elements that have neither fill nor stroke.", ["svg", "color"], "moderate", [40, 51]);
fn("src/icon-utils.ts", "buildSvg", "Composes an SVG element with viewBox, size and fill from icon data and options.", ["svg", "rendering"], "moderate", [53, 69]);
fn("src/icon-utils.ts", "getIconPrefix", "Returns the collection prefix before the colon in an icon ID.", ["parsing"], "simple", [74, 76]);
fn("src/icon-utils.ts", "sortByPreferredCollections", "Orders icons so learned and style-appropriate collections come first without mutating input.", ["sorting", "preferences"], "moderate", [78, 106]);
fn("src/icon-utils.ts", "sortByLearnedPreferences", "Orders icons by the learned collection ranking and returns input unchanged when empty.", ["sorting", "preferences"], "simple", [108, 128]);

// ── Symbols: project-sync.ts ──────────────────────────────────────────────

cls("src/project-sync.ts", "IconComponent", "Generated component description with name, source icon ID and SVG.", ["types", "codegen"], "simple", [5, 9]);
fn("src/project-sync.ts", "iconIdToComponentName", "Converts an icon name such as arrow-right into PascalCase with an Icon suffix.", ["naming", "codegen"], "simple", [15, 26]);
fn("src/project-sync.ts", "generateIconComponent", "Strips the XML declaration and dispatches to the selected framework generator.", ["codegen", "framework"], "moderate", [31, 53]);
fn("src/project-sync.ts", "generateReactComponent", "Emits a React component with SVG attributes rewritten to camelCase and props spread.", ["codegen", "react"], "moderate", [55, 69]);
fn("src/project-sync.ts", "generateVueComponent", "Emits a Vue options object whose template is the escaped SVG with attribute inheritance.", ["codegen", "vue"], "moderate", [71, 80]);
fn("src/project-sync.ts", "generateSvelteComponent", "Emits raw SVG string exports plus a class-injecting helper for Svelte.", ["codegen", "svelte"], "moderate", [87, 95]);
fn("src/project-sync.ts", "generateSolidComponent", "Emits a Solid component that spreads SVG intrinsic element props.", ["codegen", "solid"], "simple", [97, 102]);
fn("src/project-sync.ts", "generateSvgExport", "Emits a plain exported SVG string constant as the fallback format.", ["codegen", "svg"], "simple", [104, 107]);
fn("src/project-sync.ts", "parseExistingIcons", "Regex-scans an icons file for icon-ID comments paired with export names, including Vue comments.", ["parsing", "filesystem"], "moderate", [112, 154]);
fn("src/project-sync.ts", "getFileHeader", "Returns the framework-specific generated-file banner and type imports.", ["codegen", "header"], "simple", [159, 193]);
fn("src/project-sync.ts", "addIconToFile", "Detects duplicates, creates directories, appends generated component code and returns the component name.", ["filesystem", "codegen"], "moderate", [199, 239]);
fn("src/project-sync.ts", "getImportStatement", "Builds the named import statement for a component from the target file name.", ["imports", "codegen"], "simple", [244, 261]);

// ── Symbols: server.ts ────────────────────────────────────────────────────

fn("src/server.ts", "parseSearchResult", "Type guard that accepts Iconify search payloads with an icons array and numeric total.", ["validation", "iconify"], "simple", [28, 40]);
fn("src/server.ts", "parseIconSet", "Type guard that accepts payloads carrying icons or aliases.", ["validation", "iconify"], "simple", [42, 51]);
fn("src/server.ts", "parseCollections", "Type guard that accepts a non-array object as a collection map.", ["validation", "iconify"], "simple", [54, 59]);
fn("src/server.ts", "getTimeAgo", "Formats a timestamp as just now, minutes, hours, days or a locale date.", ["formatting", "history"], "simple", [61, 71]);
fn("src/server.ts", "runServer", "Creates the MCP server, registers all icon tools and connects the stdio transport.", ["mcp", "server", "tools"], "complex", [73, 627]);

// ── Symbols: commands ─────────────────────────────────────────────────────

fn("src/commands/setup.ts", "setupCommand", "Runs the interactive scope and agent selection, merges MCP entries and reports per-agent results.", ["cli", "installer"], "complex", [32, 220]);
fn("src/commands/config.ts", "configCommand", "Prints copy-paste MCP JSON blocks and config paths using Clack notes.", ["cli", "configuration"], "simple", [5, 30]);
fn("src/commands/search.ts", "searchCommand", "Searches Iconify and prints JSON, terminal links or triggers a download.", ["cli", "search"], "moderate", [17, 70]);
fn("src/commands/search.ts", "downloadIcons", "Groups icon IDs by prefix, fetches each collection and writes SVG files to the output directory.", ["download", "filesystem"], "moderate", [72, 152]);
fn("src/commands/get.ts", "getCommand", "Fetches and renders one icon, printing raw SVG or JSON metadata.", ["cli", "svg"], "simple", [11, 50]);

// ── MCP tool endpoints ────────────────────────────────────────────────────

ep("src/server.ts", "search_icons", "MCP tool that queries Iconify search and returns icon IDs ordered by learned preferences.", ["mcp-tool", "search"], "moderate", [80, 127]);
ep("src/server.ts", "get_icon", "MCP tool that returns one icon as SVG, JSX and Iconify component snippets.", ["mcp-tool", "svg"], "moderate", [130, 178]);
ep("src/server.ts", "list_collections", "MCP tool that lists collections filtered by category or name, sorted by icon count.", ["mcp-tool", "collections"], "simple", [181, 219]);
ep("src/server.ts", "recommend_icons", "MCP tool that searches a use case and orders results by style and learned collections.", ["mcp-tool", "recommendation"], "moderate", [222, 257]);
ep("src/server.ts", "get_icon_preferences", "MCP tool that reports learned collection usage counts and last-used dates.", ["mcp-tool", "preferences"], "simple", [260, 291]);
ep("src/server.ts", "clear_icon_preferences", "MCP tool that resets learned preferences and history.", ["mcp-tool", "preferences"], "simple", [294, 309]);
ep("src/server.ts", "find_similar_icons", "MCP tool that finds the same icon name in other collections plus related names.", ["mcp-tool", "discovery"], "moderate", [312, 386]);
ep("src/server.ts", "get_icons", "MCP tool that batch-fetches up to twenty icons grouped by prefix and keeps input order.", ["mcp-tool", "batch"], "moderate", [389, 475]);
ep("src/server.ts", "get_recent_icons", "MCP tool that lists recently retrieved icons with relative timestamps.", ["mcp-tool", "history"], "simple", [478, 511]);
ep("src/server.ts", "scan_project_icons", "MCP tool that parses an icons file and reports the components it already defines.", ["mcp-tool", "project-sync"], "simple", [518, 549]);
ep("src/server.ts", "sync_icon", "MCP tool that fetches an icon, adds it to the project icons file and returns import and usage snippets.", ["mcp-tool", "project-sync"], "moderate", [552, 622]);

// ── Concepts ──────────────────────────────────────────────────────────────

concept("mcp-server", "Model Context Protocol server exposing icon tools to coding agents over stdio.", ["architecture", "mcp"]);
concept("iconify-api", "Remote Iconify API that serves search results, collection metadata and icon bodies.", ["external-service", "iconify"]);
concept("svg-generation", "Pipeline that resolves an icon body into sized, colorable SVG markup.", ["rendering", "svg"]);
concept("learned-preferences", "Usage-driven ranking that prioritizes frequently used icon collections.", ["personalization", "ranking"]);
concept("project-icon-sync", "Workflow that writes generated icon components into the user's own source tree.", ["codegen", "workflow"]);

// ── Contains edges ────────────────────────────────────────────────────────

const fileIds = [
  "file:src/index.ts",
  "file:src/server.ts",
  "file:src/icon-utils.ts",
  "file:src/memory.ts",
  "file:src/project-sync.ts",
  "file:src/agents.ts",
  "file:src/utils.ts",
  "file:src/types.ts",
  "file:src/constants.ts",
  "file:src/commands/index.ts",
  "file:src/commands/setup.ts",
  "file:src/commands/config.ts",
  "file:src/commands/search.ts",
  "file:src/commands/get.ts",
  "file:src/agents.test.ts",
  "file:src/icon-utils.test.ts",
];

for (const node of nodes) {
  if (node.type === "function" || node.type === "class" || node.type === "endpoint") {
    const ownerType = node.id.startsWith("endpoint:") ? "file" : "file";
    contains(`${ownerType}:${node.filePath}`, node.id);
  }
}

// ── Imports (mirrors resolved import map) ────────────────────────────────

const imports = [
  ["src/index.ts", "src/commands/index.ts"],
  ["src/index.ts", "src/constants.ts"],
  ["src/index.ts", "src/server.ts"],
  ["src/server.ts", "src/constants.ts"],
  ["src/server.ts", "src/icon-utils.ts"],
  ["src/server.ts", "src/memory.ts"],
  ["src/server.ts", "src/project-sync.ts"],
  ["src/server.ts", "src/types.ts"],
  ["src/commands/setup.ts", "src/agents.ts"],
  ["src/commands/setup.ts", "src/types.ts"],
  ["src/commands/setup.ts", "src/utils.ts"],
  ["src/commands/config.ts", "src/agents.ts"],
  ["src/commands/search.ts", "src/constants.ts"],
  ["src/commands/search.ts", "src/icon-utils.ts"],
  ["src/commands/search.ts", "src/types.ts"],
  ["src/commands/get.ts", "src/constants.ts"],
  ["src/commands/get.ts", "src/icon-utils.ts"],
  ["src/agents.ts", "src/constants.ts"],
  ["src/agents.ts", "src/types.ts"],
  ["src/utils.ts", "src/types.ts"],
  ["src/project-sync.ts", "src/memory.ts"],
  ["src/agents.test.ts", "src/agents.ts"],
  ["src/icon-utils.test.ts", "src/icon-utils.ts"],
  ["src/constants.ts", "package.json"],
];
for (const [a, b] of imports) {
  const target = b === "package.json" ? "config:package.json" : `file:${b}`;
  importEdge(`file:${a}`, target);
}

// ── Exports ──────────────────────────────────────────────────────────────

edge("file:src/commands/index.ts", "function:src/commands/setup.ts:setupCommand", "exports", 0.8);
edge("file:src/commands/index.ts", "function:src/commands/config.ts:configCommand", "exports", 0.8);
edge("file:src/commands/index.ts", "function:src/commands/search.ts:searchCommand", "exports", 0.8);
edge("file:src/commands/index.ts", "function:src/commands/get.ts:getCommand", "exports", 0.8);

// ── Calls ────────────────────────────────────────────────────────────────

const f = (p, n) => `function:${p}:${n}`;
const e = (n) => `endpoint:src/server.ts:${n}`;

calls(f("src/server.ts", "runServer"), f("src/icon-utils.ts", "resolveIconAlias"), "get_icon/sync_icon resolve aliases through runServer wiring");
calls(f("src/server.ts", "runServer"), f("src/icon-utils.ts", "buildSvg"));
calls(f("src/server.ts", "runServer"), f("src/memory.ts", "trackUsage"));
calls(f("src/server.ts", "runServer"), f("src/project-sync.ts", "addIconToFile"));
calls(f("src/server.ts", "runServer"), f("src/project-sync.ts", "parseExistingIcons"));

calls(f("src/commands/search.ts", "searchCommand"), f("src/commands/search.ts", "downloadIcons"));
calls(f("src/commands/get.ts", "getCommand"), f("src/icon-utils.ts", "buildSvg"));
calls(f("src/commands/search.ts", "downloadIcons"), f("src/icon-utils.ts", "buildSvg"));

calls(f("src/commands/setup.ts", "setupCommand"), f("src/agents.ts", "getAgentConfigs"));
calls(f("src/commands/setup.ts", "setupCommand"), f("src/agents.ts", "getMcpServerConfig"));
calls(f("src/commands/setup.ts", "setupCommand"), f("src/agents.ts", "getOpenCodeMcpConfig"));
calls(f("src/commands/setup.ts", "setupCommand"), f("src/utils.ts", "shortenPath"));
calls(f("src/commands/setup.ts", "setupCommand"), f("src/utils.ts", "readJsonFile"));
calls(f("src/commands/setup.ts", "setupCommand"), f("src/utils.ts", "writeJsonFile"));
calls(f("src/commands/config.ts", "configCommand"), f("src/agents.ts", "getMcpServerConfig"));
calls(f("src/commands/config.ts", "configCommand"), f("src/agents.ts", "getOpenCodeMcpConfig"));

calls(f("src/project-sync.ts", "addIconToFile"), f("src/project-sync.ts", "parseExistingIcons"));
calls(f("src/project-sync.ts", "addIconToFile"), f("src/project-sync.ts", "iconIdToComponentName"));
calls(f("src/project-sync.ts", "addIconToFile"), f("src/project-sync.ts", "generateIconComponent"));
calls(f("src/project-sync.ts", "generateIconComponent"), f("src/project-sync.ts", "generateReactComponent"));
calls(f("src/project-sync.ts", "generateIconComponent"), f("src/project-sync.ts", "generateVueComponent"));
calls(f("src/project-sync.ts", "generateIconComponent"), f("src/project-sync.ts", "generateSvelteComponent"));
calls(f("src/project-sync.ts", "generateIconComponent"), f("src/project-sync.ts", "generateSolidComponent"));
calls(f("src/project-sync.ts", "generateIconComponent"), f("src/project-sync.ts", "generateSvgExport"));

calls(f("src/memory.ts", "trackUsage"), f("src/memory.ts", "loadPreferences"));
calls(f("src/memory.ts", "trackUsage"), f("src/memory.ts", "savePreferences"));
calls(f("src/memory.ts", "getPreferredCollections"), f("src/memory.ts", "loadPreferences"));
calls(f("src/memory.ts", "getRecentIcons"), f("src/memory.ts", "loadPreferences"));
calls(f("src/memory.ts", "clearPreferences"), f("src/memory.ts", "savePreferences"));
calls(f("src/memory.ts", "loadPreferences"), f("src/memory.ts", "getPreferencesPath"));
calls(f("src/memory.ts", "savePreferences"), f("src/memory.ts", "getPreferencesPath"));

calls(f("src/agents.ts", "getAgentConfigs"), f("src/agents.ts", "getClaudeCodeConfigPath"));
calls(f("src/agents.ts", "getAgentConfigs"), f("src/agents.ts", "isClaudeCodeDetected"));
calls(f("src/icon-utils.ts", "sortByPreferredCollections"), f("src/icon-utils.ts", "getIconPrefix"));
calls(f("src/icon-utils.ts", "sortByLearnedPreferences"), f("src/icon-utils.ts", "getIconPrefix"));
calls(f("src/icon-utils.ts", "buildSvg"), f("src/icon-utils.ts", "applyFillToBody"));

calls(e("get_icon"), f("src/icon-utils.ts", "resolveIconAlias"));
calls(e("get_icon"), f("src/icon-utils.ts", "buildSvg"));
calls(e("sync_icon"), f("src/project-sync.ts", "addIconToFile"));
calls(e("scan_project_icons"), f("src/project-sync.ts", "parseExistingIcons"));
calls(e("recommend_icons"), f("src/icon-utils.ts", "sortByPreferredCollections"));
calls(e("find_similar_icons"), f("src/icon-utils.ts", "sortByLearnedPreferences"));
calls(e("search_icons"), f("src/memory.ts", "getPreferredCollections"));

// ── Tests, docs, config, deploy, concepts ────────────────────────────────

edge("file:src/agents.ts", "file:src/agents.test.ts", "tested_by", 0.5);
edge("file:src/icon-utils.ts", "file:src/icon-utils.test.ts", "tested_by", 0.5);

edge("document:README.md", "file:src/index.ts", "documents", 0.5, "Documents CLI usage");
edge("document:README.md", "file:src/server.ts", "documents", 0.5, "Documents the MCP tools");
edge("document:README.md", "pipeline:.github/workflows/release.yml", "documents", 0.5, "Mentions the release process");
edge("document:skills/SKILL.md", "file:src/server.ts", "documents", 0.5, "Instructs agents to use the MCP tools");

edge("config:package.json", "file:src/index.ts", "configures", 0.6, "bin and main point at the built entry point");
edge("config:tsconfig.json", "file:src/index.ts", "configures", 0.6, "Compiler options for the TypeScript sources");
edge("pipeline:.github/workflows/release.yml", "config:package.json", "deploys", 0.7, "Builds and publishes the package to npm");

edge("file:src/server.ts", "concept:mcp-server", "implements", 0.9);
edge("file:src/server.ts", "concept:iconify-api", "depends_on", 0.6);
edge("file:src/icon-utils.ts", "concept:svg-generation", "implements", 0.9);
edge("file:src/memory.ts", "concept:learned-preferences", "implements", 0.9);
edge("file:src/project-sync.ts", "concept:project-icon-sync", "implements", 0.9);

// ── Emit batch ────────────────────────────────────────────────────────────

const out = path.join(process.cwd(), ".ua", "intermediate", "batch-1.json");
fs.writeFileSync(out, JSON.stringify({ batchIndex: 1, nodes, edges }, null, 2));
console.log(`wrote ${out}: ${nodes.length} nodes, ${edges.length} edges`);
