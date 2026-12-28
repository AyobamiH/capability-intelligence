import { possibleEffect } from "../effects.js";
import fs from "node:fs";
import path from "node:path";
import { createArtifact, componentRisk } from "../model.js";
import { inferCapabilities } from "../classify.js";
import { parseSkillFile } from "./skills.js";
import { assertMetadataPath, isExcludedPath, extractCapabilityLabels, readJson, safeText, identitySlug, stableHash, walkFiles } from "../utils.js";

const COMPONENT_DIRECTORIES = {
  agents: "agent",
  commands: "command",
  scripts: "helper-script",
  ui: "ui",
  workflows: "workflow",
  schemas: "schema",
};

// Only fixed metadata addresses inside the existing version directory.
// Never resolve a declared app, MCP, script or skill path from a manifest.
const MANIFEST_LAYOUTS = [
  ["codex", ".codex-plugin", "plugin.json"],
  ["claude", ".claude-plugin", "plugin.json"],
  ["root", "plugin.json"],
];
const SEMVER = /^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/;

function versionManifest(root, name, version) {
  const candidates = [];
  for (const [layout, ...parts] of MANIFEST_LAYOUTS) {
    const file = path.join(root, ...parts);
    if (parts.length > 1) assertMetadataPath(path.dirname(file));
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    if (!stat) continue;
    if (!stat.isFile() || stat.nlink !== 1) throw new Error("Unsafe plugin manifest");
    candidates.push({ layout, file });
  }
  if (!candidates.length) return { issue: "manifest_missing", message: "A cached version lacks a manifest." };
  if (candidates.length !== 1) {
    return { issue: "manifest_ambiguous", message: "Multiple manifest layouts found in one cached version." };
  }
  const [{ layout, file }] = candidates;
  const manifest = readJson(file);
  if (typeof manifest?.name !== "string" || !manifest.name.trim()) throw new Error("Missing plugin identity");
  if (manifest.name !== name) {
    return { issue: "identity_conflict", message: "Cached directory and plugin identity disagree." };
  }
  // Native caches also use opaque revision keys, which are not versions.
  // For alternate layouts require exact corroboration at both levels.
  const declared = manifest.version;
  if ((declared !== undefined && (typeof declared !== "string" || !declared.trim())) ||
      (layout !== "codex" && declared !== version) ||
      (SEMVER.test(version) && declared !== undefined && declared !== version)) {
    return { issue: "version_conflict", message: "Cannot reconcile cached directory and manifest version." };
  }
  return { manifest, layout };
}

export function scanInstalledPlugins(config) {
  const root = path.join(config.codexRoot, "plugins", "cache");
  if (!fs.existsSync(root)) return empty();
  assertMetadataPath(root);
  const artifacts = [];
  const edges = [];
  const findings = [];
  let records = 0;
  let parseFailures = 0;

  // Preserve legacy IDs unless two paths would identify the same provider.
  const marketplaces = new Map();
  const names = new Map();
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory() || isExcludedPath(entry.name)) continue;
    const plugins = fs.readdirSync(path.join(root, entry.name), { withFileTypes: true })
      .filter(plugin => plugin.isDirectory() && !isExcludedPath(plugin.name));
    marketplaces.set(entry.name, plugins);
    for (const plugin of plugins) {
      const key = identitySlug(plugin.name);
      names.set(key, (names.get(key) || 0) + 1);
    }
  }
  for (const [marketplace, plugins] of marketplaces) {
    for (const pluginEntry of plugins) {
      const pluginRoot = path.join(root, marketplace, pluginEntry.name);
      const versionDirectories = fs
        .readdirSync(pluginRoot, { withFileTypes: true })
        .filter((entry) => entry.isDirectory() && !isExcludedPath(entry.name) && !entry.name.startsWith("."))
        .map((entry) => entry.name)
        .sort();
      if (!versionDirectories.length) {
        records += 1;
        parseFailures += 1;
        findings.push({
          level: "error",
          code: "installed_plugin_manifest_missing",
          source: "codex-installed-plugin-cache",
          message: "An installed plugin record had no readable version manifest.",
        });
        continue;
      }
      for (const version of versionDirectories) {
        const versionRoot = path.join(pluginRoot, version);
        records += 1;
        try {
          const record = versionManifest(versionRoot, pluginEntry.name, version);
          if (record.issue) {
            parseFailures += 1;
            findings.push({ level: "error", source: "codex-installed-plugin-cache",
              code: "installed_plugin_" + record.issue, message: record.message });
            continue;
          }
          const { manifest, layout } = record;
          const slug = identitySlug(manifest.name);
          const revision = identitySlug(version);
          const disambiguate = names.get(slug) > 1 ||
            versionDirectories.some(other => other !== version && identitySlug(other) === revision);
          const versionKey = disambiguate
            ? revision + "." + stableHash(JSON.stringify([marketplace, pluginEntry.name, version]))
            : revision;
          const installationId = `plugin-installation:${slug}:${versionKey}`;
          const declared = extractCapabilityLabels(manifest.interface?.capabilities);
          const inferred = inferCapabilities(
            manifest.name,
            manifest.description,
            manifest.interface?.displayName,
            manifest.interface?.shortDescription,
            ...(manifest.keywords || []),
          );
          artifacts.push(
            createArtifact({
              id: installationId,
              type: "plugin-installation",
              name: manifest.interface?.displayName || manifest.name || pluginEntry.name,
              description: manifest.interface?.shortDescription || manifest.description,
              source: "codex-installed-plugin-cache",
              hosts: ["codex"],
              capabilities: declared.length ? declared : inferred,
              classificationEvidence: declared.length ? "declared" : inferred.length ? "inferred" : "structural",
              lifecycle: {
                discovered: "yes",
                present: "yes",
                installed: "yes",
                enabled: "unknown",
                authenticated: "unknown",
                runnable: "unknown",
                verified: "unknown",
              },
              risk: { level: "medium", reasons: ["installed plugin may expose executable integration surfaces"] },
              metadata: {
                ...([manifest.description, manifest.interface?.shortDescription].some(possibleEffect) ? { effectCaution: true } : {}),
                manifestDigest: stableHash(JSON.stringify(manifest), 64),
                manifestLayout: layout,
                version: safeText(manifest.version, 80) || "unknown",
                activeVersion: "unknown",
                marketplace: safeText(marketplace, 100),
                catalogueArtifact: `plugin:${slug}`,
              },
            }),
          );
          edges.push({ from: `plugin:${slug}`, to: installationId, type: "installed-as" });

          for (const file of walkFiles(versionRoot, (candidate) => path.basename(candidate) === "SKILL.md")) {
            records += 1;
            try {
              const relative = path.relative(versionRoot, file).split(path.sep).join("/");
              const skill = parseSkillFile(file, {
                sourceKey: `installed-${slug}-${versionKey}`,
                pathKey: identitySlug(relative),
                source: "codex-installed-plugin-cache",
                hosts: ["codex"],
                installed: true,
                provider: installationId,
                identityPath: [marketplace, pluginEntry.name, version, relative],
                relativeLocation: `installed-plugin:${slug}/${relative}`,
              });
              artifacts.push(skill);
              edges.push({ from: installationId, to: skill.id, type: "contains" });
            } catch {
              parseFailures += 1;
              findings.push({
                level: "error",
                code: "installed_plugin_skill_parse_failed",
                source: "codex-installed-plugin-cache",
                message: "An installed plugin skill could not be parsed safely.",
              });
            }
          }

          for (const [field, type, label] of [
            ["apps", "app-integration", "app integration"],
            ["mcpServers", "mcp-server", "MCP server"],
          ]) {
            const count = declarationCount(manifest[field]);
            for (let index = 0; index < count; index += 1) {
              records += 1;
              const id = `${type}:installed:${slug}:${versionKey}:${index + 1}`;
              artifacts.push(
                createArtifact({
                  id,
                  type,
                  name: `${manifest.interface?.displayName || manifest.name} ${label}`,
                  description: `${label} declared by this plugin version.`,
                  source: "codex-installed-plugin-cache",
                  hosts: ["codex"],
                  capabilities: declared.length ? declared : inferred,
                  classificationEvidence: "structural",
                  lifecycle: {
                    discovered: "yes",
                    present: "yes",
                    installed: "unknown",
                    enabled: "unknown",
                    authenticated: "unknown",
                    runnable: "unknown",
                    verified: "unknown",
                  },
                  risk: componentRisk(type),
                  metadata: { provider: installationId, declarationKind: field },
                }),
              );
              edges.push({ from: installationId, to: id, type: "provides" });
            }
          }

          for (const [directoryName, type] of Object.entries(COMPONENT_DIRECTORIES)) {
            const componentRoot = path.join(versionRoot, directoryName);
            for (const file of walkFiles(componentRoot)) {
              if (path.basename(file) === "SKILL.md") continue;
              records += 1;
              const relative = path.relative(componentRoot, file).split(path.sep).join("/");
              const id = `${type}:installed:${slug}:${versionKey}:${stableHash(relative)}`;
              artifacts.push(
                createArtifact({
                  id,
                  type,
                  name: componentName(relative, type, manifest.interface?.displayName || manifest.name),
                  description: `Installed ${type} supplied by ${manifest.interface?.displayName || manifest.name}.`,
                  source: "codex-installed-plugin-cache",
                  hosts: ["codex"],
                  capabilities: inferCapabilities(relative, manifest.description),
                  classificationEvidence: "structural",
                  lifecycle: {
                    discovered: "yes",
                    present: "yes",
                    installed: "yes",
                    enabled: "unknown",
                    authenticated: "unknown",
                    runnable: "unknown",
                    verified: "unknown",
                  },
                  risk: componentRisk(type),
                  metadata: { provider: installationId, relativeLocation: `${directoryName}/${relative}` },
                }),
              );
              edges.push({ from: installationId, to: id, type: "contains" });
            }
          }

          const hooksFile = path.join(versionRoot, "hooks.json");
          if (fs.existsSync(hooksFile)) {
            records += 1;
            const id = `hook:installed:${slug}:${versionKey}:lifecycle`;
            artifacts.push(
              createArtifact({
                id,
                type: "hook",
                name: `${manifest.interface?.displayName || manifest.name} lifecycle hooks`,
                description: "Installed plugin lifecycle hooks.",
                source: "codex-installed-plugin-cache",
                hosts: ["codex"],
                capabilities: inferred,
                classificationEvidence: "structural",
                lifecycle: {
                  discovered: "yes",
                  present: "yes",
                  installed: "yes",
                  enabled: "unknown",
                  authenticated: "unknown",
                  runnable: "unknown",
                  verified: "unknown",
                },
                risk: componentRisk("hook"),
                metadata: { provider: installationId },
              }),
            );
            edges.push({ from: installationId, to: id, type: "contains" });
          }
        } catch {
          parseFailures += 1;
          findings.push({
            level: "error",
            code: "installed_plugin_manifest_parse_failed",
            source: "codex-installed-plugin-cache",
            message: "An installed plugin version manifest could not be parsed safely.",
          });
        }
      }
    }
  }

  return {
    artifacts,
    edges,
    findings,
    sources: [{
      id: "codex-installed-plugin-cache",
      status: "available",
      records,
      represented: artifacts.length,
      deduplicated: 0,
      parseFailures,
    }],
  };
}

function declarationCount(value) {
  if (typeof value === "string" && value) return 1;
  if (Array.isArray(value)) return value.length;
  if (value && typeof value === "object") return Object.keys(value).length;
  return 0;
}

function componentName(relative, type, providerName) {
  const base = path.basename(relative, path.extname(relative));
  if (["openai", "index", "main"].includes(base.toLowerCase())) {
    const parent = path.basename(path.dirname(relative));
    return parent === "."
      ? `${providerName} ${type}`
      : parent.replace(/[-_]+/g, " ");
  }
  return base.replace(/[-_]+/g, " ");
}

function empty() {
  return {
    artifacts: [],
    edges: [],
    findings: [],
    sources: [{ id: "codex-installed-plugin-cache", status: "absent", records: 0, represented: 0, deduplicated: 0, parseFailures: 0 }],
  };
}
