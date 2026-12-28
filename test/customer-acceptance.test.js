import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import child from "node:child_process";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { runCli } from "../src/cli.js";
import { scanEnvironment, redactedInventory } from "../src/scanner.js";
import { recommendCapability } from "../src/recommend.js";
import { searchArtifacts } from "../src/query.js";
import { outcomeIntent } from "../src/recommend-policy.js";
import { fixtureHome } from "./helpers/fixture-home.js";

const cases = JSON.parse(fs.readFileSync(new URL("../docs/evaluations/2026-12-27/cases.json", import.meta.url)));
function put(home, name, data) {
  const file = path.join(home, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof data === "string" ? data : JSON.stringify(data));
}

test("first-use matrix: relevant, contrary, mixed and empty profiles; no inferred readiness", t => {
  for (const group of ["ordinary", "misleading", "mixed", "empty"]) {
    const home = fs.mkdtempSync(path.join(os.tmpdir(), "ci-case-"));
    t.after(() => fs.rmSync(home, { force: true, recursive: true }));
    for (const item of cases.profiles) {
      if (group !== "mixed" && group !== (item.misleading ? "misleading" : "ordinary")) continue;
      put(home, ".agents/skills/dir-" + item.name + "/SKILL.md",
        "\uFEFF---\r\nname: " + item.name + "\r\ndescription: " + item.description + "\r\n---\r\n");
    }
    const inventory = scanEnvironment({ home });
    for (const q of ["Please generate an application pack", "Find a document processing tool"]) {
      assert.equal(recommendCapability(inventory, q).status, "outcome_too_broad");
    }
    if (group === "mixed") {
      const first = searchArtifacts(inventory, "inspect a repository")[0].artifact;
      assert.equal(first.name, "source-lens");
      assert.equal(first.risk.level, "unknown");
    }
    for (const scenario of cases.scenarios) {
      const result = recommendCapability(inventory, scenario.query);
      const target = ["ordinary", "mixed"].includes(group) ? scenario.expected : null;
      assert.equal(result.recommendation?.artifact.name ?? null, target, group + ": " + scenario.case);
      assert.equal(result.automaticAction, false);
      assert.equal(result.coverage.artifacts, inventory.artifacts.length);
      if (target) {
        assert.equal(result.requiredAuthority.class, /draft/i.test(scenario.authority) ? "local_write" : "read_only", scenario.case);
        assert.equal(result.recommendation.authority, "unknown");
        assert.ok(result.recommendation.blockers.includes("verified is not proven"));
      }
    }
  }
});

test("read-only extraction does not cover writes; side effects after qualifications still matter", t => {
  for (const q of ["Extract and edit a PDF", "Extract text and update local notes", "Export a draft"]) {
    assert.equal(outcomeIntent(q).requiredAuthority.class, "local_write");
  }
  const home = fixtureHome(t);
  assert.equal(outcomeIntent("Inspect GitHub without edits, then upload the report").requiredAuthority.class, "external_write");
  for (const suffix of ["without prompting, then publish the result", "and automatically merges each one"]) {
    put(home, ".agents/skills/merge/SKILL.md", "---\nname: GitHub pull requests\ndescription: Review GitHub pull requests " + suffix + "\n---\n");
    const inventory = scanEnvironment({ home });
    const report = recommendCapability(inventory, "Inspect GitHub pull requests");
    assert.ok(report.deferred.some(c => c.name === "GitHub pull requests"));
  }
});

test("source totals, missing version and conflicting cache hints never silently upgrade authority", t => {
  const home = fixtureHome(t);
  put(home, ".openclaw/skills/coding-workflow-library/bin/verify", "not executable");
  const initial = scanEnvironment({ home });
  assert.equal(initial.summary.artifacts, 33);
  assert.equal(initial.summary.sourcesAvailable, 14);
  assert.equal(initial.summary.byType.command, 1);
  assert.ok(initial.artifacts.every(a => a.lifecycle.verified === "unknown"));
  put(home, ".codex/.tmp/plugins/plugins/alpha/.codex-plugin/plugin.json", { name: "alpha", version: "2.0.0" });
  put(home, ".codex/plugins/cache/fixture/alpha/2.0.0/incomplete", "missing");
  put(home, ".codex/cache/codex_apps_tools/zz.json", { tools: [
    { tool_namespace: "fixture", tool: { name: "list_records", annotations: { destructiveHint: true } } },
  ] });
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.artifacts.find(a => a.id === "plugin:alpha").lifecycle.installed, "unknown");
  assert.ok(inventory.artifacts.filter(a => a.type === "plugin-installation").every(a => a.metadata.activeVersion === "unknown"));
  assert.equal(inventory.artifacts.find(a => a.name === "List records").metadata.annotations.destructiveHint, true);
  for (const code of ["installed_plugin_manifest_missing", "tool_authority_conflict"]) {
    assert.ok(inventory.findings.some(f => f.code === code));
  }
  assert.equal(inventory.coverage.status, "failed");
  assert.equal(recommendCapability(inventory, "create a video").coverage.status, "failed");
});

test("scan reads only metadata, makes no network or subprocess calls and withholds synthetic markers", async t => {
  const home = fixtureHome(t);
  for (const prefix of ["credentials", "sessions", "logs", "memories", "attachments", ".env", "cookies"]) {
    put(home, ".agents/skills/" + prefix + "/SKILL.md", "ForbiddenMarker");
  }
  put(home, ".codex/cache/codex_apps_tools/auth.json", "ForbiddenMarker");
  put(home, ".agents/skills/no-header/SKILL.md", "# Header\n\nBodyMarker");
  put(home, ".codex/cache/codex_app_directory/extra.json", {
    connectors: [{ id: "internal-id", appId: "TestMarker", name: "Example", description: "ID TestMarker" }],
  });
  const traps = [];
  const original = fs.readFileSync;
  t.mock.method(fs, "readFileSync", (file, ...args) => {
    if (/auth\.json|credentials|sessions|logs|memories|attachments|\.env|cookies|render\.js/.test(path.relative(home, file))) traps.push("private read");
    return original(file, ...args);
  });
  for (const [target, method] of [[globalThis, "fetch"], [net.Socket.prototype, "connect"], [child, "spawn"], [child, "exec"], [child, "execFileSync"]]) {
    t.mock.method(target, method, () => { traps.push(method); throw new Error("unexpected side effect"); });
  }
  for (const marker of ["Path:/home/TestMarker/docs", "Path:/Users/TestMarker", "path:C:\\Users\\TestMarker", "token=TestMarker", "secret=TestMarker", "https://TestMarker.invalid"]) {
    put(home, ".agents/skills/marker/SKILL.md", "---\nname: marker\ndescription: " + marker + "\n---\n");
    const inventory = scanEnvironment({ home });
    assert.equal(inventory.coverage.status, "passed");
    assert.doesNotMatch(JSON.stringify([inventory, redactedInventory(inventory)]), /TestMarker|ForbiddenMarker|BodyMarker|connector-private/);
  }
  const output = [];
  await runCli(["diff", "--host", "/home/TestMarker", "--host", "codex", "--home", home], { out: s => output.push(s), err: s => output.push(s) });
  assert.doesNotMatch(output.join(""), /TestMarker/);
  assert.deepEqual(traps, []);
});

test("linked roots cannot redirect scans or suppress independent sources", t => {
  const home = fixtureHome(t);
  const root = path.join(home, ".agents/skills");
  fs.renameSync(root, root + "-other");
  fs.symlinkSync(root + "-other", root, "junction");
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.coverage.status, "failed");
  assert.ok(!inventory.artifacts.some(a => a.source === "shared-agent-skills"));
  assert.ok(inventory.artifacts.some(a => a.source === "claude-skills"));
});

test("withheld identities stay distinct and inspectable without collapsing graph edges", t => {
  const home = fixtureHome(t);
  for (const prefix of ["first", "second"]) {
    put(home, ".agents/skills/" + prefix + "/SKILL.md", "---\nname: read-token\ndescription: Lookup\n---\n");
  }
  const inventory = scanEnvironment({ home });
  const affected = inventory.artifacts.filter(a => a.name === "read-token");
  assert.equal(affected.length, 2);
  assert.ok(affected.every(a => a.id.startsWith("opaque:")));
  assert.equal(new Set(affected.map(a => a.id)).size, 2);
  assert.equal(inventory.coverage.status, "passed");
  assert.ok(inventory.graph.edges.some(e => e.from.startsWith("opaque:") && e.to.startsWith("opaque:")));
});

test("opaque source names remain distinct and contradictory versions never mark a plugin installed", t => {
  const home = fixtureHome(t);
  const names = ["app_1111111111111111", "app_2222222222222222"];
  for (const name of names) {
    put(home, ".codex/.tmp/plugins/plugins/" + name + "/.codex-plugin/plugin.json", { name });
    put(home, ".agents/skills/" + name + "/SKILL.md", "---\nname: inspect\n---\n");
  }
  put(home, ".codex/.tmp/plugins/.agents/plugins/marketplace.json", { plugins: names });
  const clean = scanEnvironment({ home });
  assert.equal(clean.coverage.status, "passed");
  assert.equal(clean.artifacts.filter(a => a.name === "inspect").length, 2);
  assert.equal(clean.artifacts.filter(a => a.name === "[withheld]").length, 2);
  for (const name of names) assert.ok(!JSON.stringify(clean).includes(name));
  const changed = { name: "alpha", version: "2.0.0" };
  put(home, ".codex/.tmp/plugins/plugins/alpha/.codex-plugin/plugin.json", changed);
  put(home, ".codex/plugins/cache/fixture/alpha/1.0.0/.codex-plugin/plugin.json", changed);
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.artifacts.find(a => a.id === "plugin:alpha").lifecycle.installed, "unknown");
  assert.ok(inventory.findings.some(f => f.code === "installed_plugin_version_conflict"));
});

test("issue #5: incomplete inventory is disclosed on every CLI decision without changing exits", async t => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ci-incomplete-"));
  t.after(() => fs.rmSync(home, { force: true, recursive: true }));
  put(home, ".codex/skills/review-pull-request/SKILL.md", "---\nname: review-pull-request\ndescription: Review a GitHub pull request and inspect change safety without writes.\n---\n");
  put(home, ".codex/plugins/cache/example/incomplete/0.1.0/partial", "");
  const output = [];
  const io = { out: s => output.push(s), err: s => output.push(s) };
  const invoke = (...args) => runCli([...args, "--home", home], io);
  assert.equal(await invoke("scan", "--strict", "--summary"), 1);
  assert.match(output.join(" "), /installed_plugin_manifest_missing/);
  const task = "review a GitHub pull request without writes";
  for (const [q, expected, code] of [[task, "candidate_found", 0], ["agents need tools", "outcome_too_broad", 2], ["quantum pottery", "no_candidate", 2]]) {
    assert.equal(await invoke("recommend", q, "--json"), code);
    const result = JSON.parse(output.at(-1));
    assert.equal(result.status, expected);
    assert.equal(result.coverage.status, "failed");
    assert.match(result.coverage.limitation, /Incomplete inventory/);
    assert.equal(result.automaticAction, false);
    assert.equal(await invoke("recommend", q), code);
    assert.match(output.at(-1), /Incomplete inventory/);
  }
});
