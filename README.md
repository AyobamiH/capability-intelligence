# Capability Intelligence

Version `0.2.0` is published on npm under `latest`. Registry digest, fresh-cache installation and CLI acceptance are recorded in [release evidence](docs/releases/npm-v0.2.0-evidence.json).


[![Validate](https://github.com/AyobamiH/capability-intelligence/actions/workflows/validate.yml/badge.svg)](https://github.com/AyobamiH/capability-intelligence/actions/workflows/validate.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Capability Intelligence answers three questions:

1. What capabilities are present or discoverable?
2. Are they installed, enabled, authenticated, runnable, or verified?
3. What authority, dependencies, and risks would be involved in using them?

It is a standalone, local-first product. It does not execute autonomous coding workflows and does not verify engineering claims like OpsTruth.

## Agent Orientation

Capability Intelligence is heading toward better **agent decision support**: truthful capability discovery, lifecycle readiness, bounded recommendation, authority visibility, and explicit evidence gaps. It is not heading toward workflow execution, automatic installation, a generic capability broker, or a multi-agent control plane without new evidence and a separate product decision.

Available now:

- allowlisted local inventory across skills, plugins, app tools, connectors, commands, routes, schemas, templates, and documentation controls;
- strict source coverage and privacy validation;
- deterministic search, inspection, diagnostics, host comparison, and redacted export;
- advisory `recommend` decisions with confidence, authority, name and intent coverage, and lifecycle blockers;
- explicit observed-receipt overlays tied to current artifact fingerprints;
- a bounded loopback dashboard and read-only local API.

Agents should read `AGENTS.md`, `docs/product-contract.md`, `docs/MATURITY.md`, and `docs/BACKLOG.md` before changing product direction. `docs/MATURITY.md` states current proof and limitations; `docs/BACKLOG.md` owns priority and acceptance. Material behavior changes must update those authorities and `CHANGELOG.md` before handoff.

## Distribution

The source is released under the [MIT License](LICENSE) at `AyobamiH/capability-intelligence`. The public npm package is `capability-intelligence`, with `0.1.0` as the first published version.

```bash
npm install --global capability-intelligence@0.2.0
capability-intelligence coverage
```

Node.js 20 or newer is required. Both `capability` and `capability-intelligence` are installed. This branch prepares **0.2.1**. The current 0.2.0 release can over-rank misleading names: check descriptions with `inspect ID --json` and run `coverage` separately. The integrated advice, download and coverage improvements below require the candidate. To evaluate a separately supplied and verified candidate tarball, run `npm install --prefix ./trial --offline --ignore-scripts --no-audit --no-fund ./capability-intelligence-0.2.1.tgz` in an empty test directory and use `./trial/node_modules/.bin/capability` (Windows: `.\trial\node_modules\.bin\capability.cmd`) in the examples.

## First decision

1. Run `capability scan --summary`. A pass reconciles detected records; it does not mean every source exists. For zero records, run `capability coverage`. Use `--home PATH` on each command to select another profile root (the parent of .agents, .codex etc.). Windows and WSL profiles are distinct. No login is needed.
2. Search with `capability ask "inspect a repository"`. Ask lists matches; `capability recommend "inspect repository structure without modifying files"` advises on the full snapshot. Search can include partial matches. Name the output and domain. Skill metadata alone does not establish low risk. Exit 2 means no match or clarification needed. A recommendation may still have incomplete coverage: use `capability doctor` to investigate; strict coverage failures exit 1.
3. Copy a returned ID into `capability inspect ID --json`. Compare the description, source, permission hints, dependencies and readiness gaps. Unknown permissions are not approval. A high match is about the task, not execution. For a description like `Requires warehouse-connection.`, use `capability recommend "Report stock shortages" --json` to check `recommendation.artifact.dependencyHints` and `recommendation.blockers`: a name can be missing, ambiguous or present without proving readiness. The CLI never opens the referenced service. App and MCP declarations do not establish installation. These declarations and automatic hooks are visible in inventory but excluded from advice. Check the provider independently before using anything.
4. Run `capability export --redacted --output ./inventory.json`. Review names, labels and IDs before sharing. To remove a global installation use `npm uninstall --global capability-intelligence`; exported files and sources remain yours.

**Empty profile example:** in a new scratch directory create `.agents/skills/source-lens/SKILL.md` with just this synthetic metadata:

```text
---
name: source-lens
description: Inspect repository structure and explain source folders with read-only access.
---
```

Run `capability recommend "inspect repository structure" --home .` there. Expect source-lens, with unproven authority and readiness. This demonstrates a match, not a working tool. Remove the scratch directory when finished.

For source development:

```bash
git clone https://github.com/AyobamiH/capability-intelligence.git
cd capability-intelligence
npm ci --ignore-scripts --no-audit --no-fund
npm run test:portable
```

## Current Sources

The default scanner uses an allowlist rooted at the current user's home directory:

- Codex system and user skills
- shared `.agents/skills`
- Claude skills
- the local Codex plugin catalogue and marketplace policy, including visible `present=no` placeholders for indexed entries whose manifests are not materialized
- installed Codex cache metadata: a single `.codex-plugin/plugin.json`, `.claude-plugin/plugin.json` or `plugin.json` at each cached version root. A directory name alone never proves the active version
- cached app-tool schemas and safety annotations
- cached app-directory connector metadata
- OpenClaw bundled, local-extension, and managed-package plugin manifests
- the autonomous coding workflow library's skills, scripts, routes, schemas, templates, and documentation controls

It deliberately excludes authentication state, environment values, sessions, attachments, memories, logs, credentials, shell snapshots, and arbitrary configuration.

## CLI

```bash
capability scan
capability scan --json
capability scan --strict --summary
capability coverage
capability ask "create a product video"
capability recommend "review a GitHub pull request"
capability recommend "review a GitHub pull request" --json
capability inspect ID
capability doctor
capability risks --level high
capability duplicates
capability unlabelled
capability unlabelled --json
capability receipts --input /path/to/receipts.json
capability scan --receipts /path/to/receipts.json --json
capability diff --host codex --host claude
capability export --output ./capabilities.json --redacted
capability export --output ./capabilities.json --redacted --force
capability serve --port 4317
```

Outcome search returns only artifacts with a positive lexical or concept match. Lifecycle readiness helps order those relevant results; empty or unrelated queries do not receive readiness-ranked fallback results.

`recommend` turns a concrete outcome into one bounded agent-facing decision record. It prefers task-level, lower-authority candidates, reports confidence, requested authority, candidate-authority alignment, name coverage, intent coverage, and unproven lifecycle gates, and defers write or destructive matches. Generic name words such as `create`, `new`, and `add` cannot outrank the requested object merely because they appear in a capability name. Negative clauses such as `without writes` do not become tool-selection targets, while useful context such as `before a local commit` remains available to distinguish a pre-commit check from an unrelated scanner. Broad prompts are rejected instead of being dressed up as useful recommendations. The command evaluates the complete relevant set rather than only the first display page, but never installs, enables, authenticates, or invokes a capability; use still requires a separate authority decision.

CLI options are command-specific. Unknown options and repeated singleton options fail instead of being ignored. `risks --level` accepts only `critical`, `high`, `medium`, `low`, or `unknown`.

`unlabelled` makes plugin-manifest metadata gaps inspectable. It lists every catalogue plugin without the standard capability field together with its safe description, manifest category, broad inferred labels, declared integration-surface counts, risk, and lifecycle. Inferred purpose remains inferred, and every unobserved runtime state remains unknown.

Connector directory flags are retained only as metadata hints. They do not set installed, enabled, authenticated, runnable, or verified lifecycle state.

Observed receipts are an explicit local overlay. A bounded v1 receipt must match the current artifact fingerprint and required observation checks before it can affect the report. Receipt import does not invoke capabilities or mutate their sources, and the v1 operator-trust boundary is not a cryptographic issuer attestation.

The loopback dashboard uses the same outcome-matching contract as the CLI. Inventory requests are paginated with an exact total and a default page size of 50. Evidence detail includes structural relationships, while diagnostics and host comparison remain read-only views.

Run `capability serve --port 4317` and visit http://127.0.0.1:4317. Type an outcome and press Enter for advice, then Inspect evidence. Filters affect browsing only. Use Download redacted JSON for the full snapshot. Stop with Ctrl+C and restart to refresh. The API includes `GET /api/recommend?q=...` (1–500 characters) and `GET /api/export`. Keep prompts free of private data.

The local API exposes bounded `GET` routes for inventory, coverage, search, artifact detail, diagnostics, and host comparison. It has no mutation route and does not rescan sources while the server is running.

All commands are read-only except `export`, which writes the requested report, and `serve`, which starts a local HTTP process. Export refuses to replace an existing file unless `--force` is explicit and writes the resulting file with owner-only permissions where the platform supports them. Neither command changes a capability source.

## Lifecycle Truth

Every artifact carries separate state:

```text
discovered -> present -> installed -> enabled -> authenticated -> runnable -> verified
```

`unknown` is a first-class answer. `not_applicable` is distinct from both `no` and `unknown`. A cached tool schema does not prove authentication. An installed plugin does not prove it is enabled. A manifest description does not prove runtime behaviour.

## Development

```bash
npm install --package-lock-only --ignore-scripts
npm run test:portable
npm run check
```

`test:portable` is the deterministic public CI gate. `check` additionally validates a strict scan of the current operator's allowlisted local capability sources; CI cannot manufacture that private local source surface.

See [docs/product-contract.md](docs/product-contract.md), [docs/source-coverage.md](docs/source-coverage.md), [docs/privacy.md](docs/privacy.md), [docs/product-decisions.md](docs/product-decisions.md), [docs/observed-receipts.md](docs/observed-receipts.md), [docs/BACKLOG.md](docs/BACKLOG.md), [docs/MATURITY.md](docs/MATURITY.md), the [service/media recommendation evaluation](docs/evaluations/2026-08-31-service-media-recommendation.md), and [docs/saas-architecture.md](docs/saas-architecture.md).

Bounded product reconnaissance is indexed in [docs/product-recon/README.md](docs/product-recon/README.md), including the [unlabelled plugin manifest audit](docs/product-recon/UNLABELLED_PLUGIN_MANIFEST_AUDIT.md). The seven pre-contract handoff/model drafts are retained in a dated, package-excluded historical archive with a per-file disposition; they are not current product authority.
