import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const core = await import(
  "/Users/timothy/Desktop/opspace/external/Understand-Anything/understand-anything-plugin/packages/core/dist/index.js"
);
const { validateGraph, detectLayers, generateHeuristicTour } = core;

const root = process.cwd();
const ua = path.join(root, ".ua");
const read = (p) => JSON.parse(fs.readFileSync(path.join(ua, p), "utf8"));

const assembled = read("intermediate/assembled-graph.json");
const layers = read("intermediate/layers.json");
const tour = read("intermediate/tour.normalized.json");
const scan = read("intermediate/scan-result.json");

const graph = {
  version: "1.0.0",
  project: {
    name: "better-icons",
    languages: ["typescript", "yaml", "json", "markdown"],
    frameworks: [
      "Model Context Protocol SDK",
      "Commander.js",
      "Bun",
      "@clack/prompts",
      "Zod",
    ],
    description:
      "MCP server and CLI for searching and retrieving icons from 200+ Iconify libraries, with learned preferences and project icon syncing.",
    analyzedAt: new Date().toISOString(),
    gitCommitHash: execSync("git rev-parse HEAD", { cwd: root }).toString().trim(),
  },
  nodes: assembled.nodes,
  edges: assembled.edges,
  layers,
  tour,
};

const nodeIds = new Set(graph.nodes.map((n) => n.id));
const layerRefs = new Set(layers.flatMap((l) => l.nodeIds));
const missingFileNodes = graph.nodes
  .filter((n) => ["file", "config", "document", "service", "pipeline", "table", "schema", "resource", "endpoint"].includes(n.type))
  .map((n) => n.id)
  .filter((id) => !layerRefs.has(id));
if (missingFileNodes.length) {
  console.error("unassigned file-level nodes:", missingFileNodes);
  process.exit(1);
}
for (const id of [...layerRefs, ...tour.flatMap((s) => s.nodeIds)]) {
  if (!nodeIds.has(id)) {
    console.error("dangling reference:", id);
    process.exit(1);
  }
}

const result = validateGraph(graph);
console.log("validateGraph success:", result.success);
const fatal = (result.issues || []).filter((i) => i.level === "fatal");
const dropped = (result.issues || []).filter((i) => i.level === "dropped");
console.log("issues:", (result.issues || []).length, "fatal:", fatal.length, "dropped:", dropped.length);
if (fatal.length || dropped.length || !result.success) {
  console.log(JSON.stringify(result.issues, null, 2).slice(0, 4000));
  process.exit(1);
}

const valid = result.data;
const detected = detectLayers(valid);
const heuristicTour = generateHeuristicTour(valid);
console.log("detectLayers:", detected.length, "layers ->", detected.map((l) => l.name).join(", "));
console.log("generateHeuristicTour:", heuristicTour.length, "steps");

fs.writeFileSync(path.join(ua, "knowledge-graph.json"), JSON.stringify(valid, null, 2));

// Dashboard config: keep analysis data fresh but no commit hook.
fs.writeFileSync(
  path.join(ua, "config.json"),
  JSON.stringify({ autoUpdate: false, outputLanguage: "en" }, null, 2) + "\n",
);

// Overview-only code lessons derived from node summaries (no LLM calls).
const fileNodes = valid.nodes.filter((n) =>
  ["file", "config", "document", "pipeline"].includes(n.type),
);
const lessons = {
  version: 1,
  generatedAt: new Date().toISOString(),
  files: Object.fromEntries(
    fileNodes.map((n) => [n.filePath, { overview: n.summary, sections: [] }]),
  ),
};
fs.writeFileSync(path.join(ua, "code-lessons.json"), JSON.stringify(lessons, null, 2) + "\n");

fs.writeFileSync(
  path.join(ua, "intermediate", "review.json"),
  JSON.stringify({ issues: [], warnings: [], stats: {
    totalNodes: valid.nodes.length,
    totalEdges: valid.edges.length,
    totalLayers: valid.layers.length,
    tourSteps: valid.tour.length,
  } }, null, 2),
);

console.log(
  "saved:",
  valid.nodes.length,
  "nodes,",
  valid.edges.length,
  "edges,",
  valid.layers.length,
  "layers,",
  valid.tour.length,
  "tour steps,",
  fileNodes.length,
  "code lessons",
);
