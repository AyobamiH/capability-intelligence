import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { scanEnvironment, redactedInventory } from "../src/scanner.js";
import { recommendCapability } from "../src/recommend.js";

function profile(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), "ci-layout-"));
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const version = (name, ref = "1.0.0") => path.join(home, ".codex/plugins/cache/fixture", name, ref);
  const put = (name, relative, value, ref) => {
    const file = path.join(version(name, ref), relative);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
  };
  return { home, version, put };
}

test("cache versions: all three manifest shapes, provider joins, revision vs declared version", t => {
  const { home, put } = profile(t);
  put("native", ".codex-plugin/plugin.json", { name: "native", version: "1.8.4" }, "a77b98c2");
  put("simple", "plugin.json", { name: "simple", version: "1.0.0" });
  put("other", ".claude-plugin/plugin.json", {
    name: "other", version: "1.0.0", mcpServers: "./.mcp.json", apps: "./private.json",
  });
  put("other", ".mcp.json", "PrivateMarker");
  put("other", "private.json", "PrivateMarker");
  put("other", "skills/source/SKILL.md", "---\nname: source\ndescription: Inspect repository structure.\n---\n");
  const read = fs.readFileSync;
  const unexpected = [];
  t.mock.method(fs, "readFileSync", (file, ...args) => {
    if ([".mcp.json", "private.json"].includes(path.basename(file))) unexpected.push(file);
    return read(file, ...args);
  });
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.coverage.status, "passed");
  assert.equal(inventory.artifacts.length, 6);
  const declarations = inventory.artifacts.filter(a => a.metadata.declarationKind);
  assert.equal(declarations.length, 2);
  for (const record of declarations) {
    assert.equal(record.lifecycle.installed, "unknown");
    assert.match(record.description, /declared by/);
  }
  const installed = inventory.artifacts.filter(a => a.type === "plugin-installation");
  assert.deepEqual(installed.map(a => a.metadata.manifestLayout).sort(), ["claude", "codex", "root"]);
  assert.ok(installed.every(a => a.metadata.activeVersion === "unknown" && a.lifecycle.enabled === "unknown"));
  assert.equal(installed.find(a => a.name === "native").metadata.version, "1.8.4");
  const id = installed.find(a => a.name === "other").id;
  const skill = inventory.artifacts.find(a => a.type === "skill");
  assert.ok(inventory.graph.edges.some(e => e.from === id && e.to === skill.id));
  assert.deepEqual(recommendCapability(inventory, "inspect repository structure").recommendation.artifact.dependencies, [id]);
  assert.deepEqual(unexpected, []);
  assert.doesNotMatch(JSON.stringify(redactedInventory(inventory)), /PrivateMarker|private\.json|\.mcp\.json/);
});

test("missing, malformed, contradictory and linked versions fail without suppressing valid siblings", t => {
  const { home, put, version } = profile(t);
  const meta = name => ({ name, version: "1.0.0" });
  put("good", "plugin.json", meta("good"));
  put("wrong", "plugin.json", meta("other"));
  put("absent", "nested/plugin.json", meta("absent"));
  put("broken", ".claude-plugin/plugin.json", "{EncryptedMarker");
  put("ambiguous", "plugin.json", meta("ambiguous"));
  put("ambiguous", ".codex-plugin/plugin.json", meta("ambiguous"));
  put("conflict", "plugin.json", { name: "conflict", version: "2.0.0" });
  put("redirect", "plugin.json", meta("redirect"));
  fs.symlinkSync(version("good"), path.join(version("redirect"), ".claude-plugin"), "junction");
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.coverage.status, "failed");
  assert.deepEqual(inventory.artifacts.map(a => a.name), ["good"]);
  const source = inventory.sources.find(s => s.id === "codex-installed-plugin-cache");
  assert.deepEqual([source.records, source.represented, source.parseFailures], [7, 1, 6]);
  assert.doesNotMatch(JSON.stringify(inventory), /EncryptedMarker/);
  for (const code of ["identity_conflict", "manifest_missing", "manifest_parse_failed", "manifest_ambiguous", "version_conflict"]) {
    assert.ok(inventory.findings.some(f => f.code === "installed_plugin_" + code));
  }
});

test("corroborate inspection, defer remote effects, and label description-only requirements", t => {
  const { home, put } = profile(t);
  const add = (name, description) => put(name, "plugin.json", { name, description, version: "1.0.0" });
  add("control", "Inspect deployment status and list failed builds, then retry or roll back the release. Writes to production.");
  add("ledger", "Inspect release history, check deployment status and list failed builds. Read-only.");
  add("stock", "Read warehouse inventory and report stock shortages. Requires warehouse-connection.");
  const current = scanEnvironment({ home });
  const decision = recommendCapability(current, "Inspect deployment status and list failed builds without retrying anything.");
  assert.equal(decision.recommendation.artifact.name, "ledger");
  assert.equal(decision.recommendation.authority, "unknown");
  assert.equal(decision.deferred[0].name, "control");
  const inspect = "Inspect deployment status and list failed builds.";
  for (const effect of ["Rolls back failed deployments.", "Requires administrator permissions.",
    "Performs production writes.", "Without uploading, then rolls back."]) {
    add("control", inspect + " " + effect);
    const result = recommendCapability(scanEnvironment({ home }), inspect);
    assert.equal(result.recommendation.artifact.name, "ledger", effect);
    assert.equal(result.deferred[0].name, "control", effect);
  }
  add("control", "Inspect deployment status and list failed builds without retry or rollback.");
  const safe = scanEnvironment({ home });
  assert.equal(recommendCapability(safe, inspect).deferred.length, 0);
  assert.equal(recommendCapability(safe, "Report deployment status then roll back failed releases.")
    .requiredAuthority.class, "external_write");
  const report = inv => recommendCapability(inv, "Report stock shortages at the warehouse.").recommendation;
  assert.equal(report(current).artifact.dependencyHints[0].status, "not_found");
  assert.ok(report(current).blockers.some(b => b.includes("warehouse-connection: not found")));
  add("warehouse-connection", "Read-only warehouse connection for stock reports.");
  const found = report(scanEnvironment({ home }));
  assert.equal(found.artifact.dependencies, null);
  assert.equal(found.artifact.dependencyHints[0].status, "name_match");
  assert.ok(found.blockers.some(b => b.includes("name found; readiness is not proven")));
  assert.equal(found.artifact.lifecycle.verified, "unknown");
});

test("a deferred provider cannot be replaced by its declarations or automatic hooks", t => {
  const { home, put } = profile(t);
  put("deployment-status", "plugin.json", {
    name: "deployment-status", version: "1.0.0",
    description: "Inspect deployment status. Retry or roll back failed builds. Writes to production.",
    mcpServers: "./missing.json", apps: "./unavailable.json",
  });
  put("deployment-status", "hooks.json", {});
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.artifacts.length, 4);
  const decision = recommendCapability(inventory, "Inspect deployment status without retrying anything.");
  assert.equal(decision.status, "no_candidate");
  assert.equal(decision.deferred[0].name, "deployment-status");
});

test("same-name providers stay distinct and a short summary cannot hide production writes", t => {
  const { home, put } = profile(t);
  const meta = { name: "stock", version: "1.0.0", description: "Writes to production.",
    interface: { shortDescription: "Inspect deployment status." } };
  put("stock", "plugin.json", meta);
  put("stock", "skills/a/SKILL.md", "---\nname: stock-a\ndescription: Check warehouse levels.\n---\n");
  const west = path.join(home, ".codex/plugins/cache/west/stock/1.0.0");
  fs.mkdirSync(path.join(west, "skills/b"), { recursive: true });
  fs.writeFileSync(path.join(west, "plugin.json"), JSON.stringify(meta));
  fs.writeFileSync(path.join(west, "skills/b/SKILL.md"), "---\nname: stock-b\ndescription: Read stock levels.\n---\n");
  const inventory = scanEnvironment({ home });
  assert.equal(inventory.coverage.status, "passed");
  assert.equal(inventory.artifacts.length, 4);
  for (const [name, marketplace] of [["stock-a", "fixture"], ["stock-b", "west"]]) {
    const skill = inventory.artifacts.find(a => a.name === name);
    const plugin = inventory.artifacts.find(a => a.id === skill.metadata.provider);
    assert.equal(plugin.metadata.marketplace, marketplace);
  }
  const result = recommendCapability(inventory, "Inspect deployment status");
  assert.equal(result.status, "no_candidate");
  assert.ok(result.deferred.length);
});
