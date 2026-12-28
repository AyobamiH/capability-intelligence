# Product Decisions

## Cache and prerequisite evidence — 28 December 2026

Two real cache inventories and a separate operator fixture demonstrate that one fixed manifest location misses supported plugin metadata. Accept the three documented locations in the existing root, retaining a single identity check and refusing ambiguous evidence. Do not follow manifest paths or infer the active version. Use exact names for bounded prerequisite hints, not installation or proof of access. An inspection match that also describes privileged writes must be deferred.

## Customer decision correction — 27 December 2026

Conflicting skill names and partial coverage in real first use justify a patch. Use descriptions to corroborate task fit, defer plausible external effects and state the source scope even when abstaining. This deterministic policy is not semantic understanding. Preserve local-only observations; no second real producer justifies issuer infrastructure (CI-008). No allowlisted evidence selects an active cached version (CI-009). Keep those two investigations conditional. Do not change the hosted, execution or browser roadmap. Existing npm versions are immutable; a fix needs separate protected validation and maintainer approval.

## Current Product

Capability Intelligence remains a standalone, public-source, local-first alpha for a technical operator. It inventories capability metadata and evidence state. It does not execute capabilities, run autonomous coding workflows, or verify engineering outcomes.

## Interface

The CLI is the complete operator surface. The loopback dashboard remains one compact inspector with bounded inventory, evidence detail, diagnostics, and host comparison. Mobile is supported for inspection, not positioned as the primary operating environment.

## Search And Scale

CLI, API, and dashboard outcome matching use the same deterministic implementation. Type and risk remain explicit filters. Empty outcome search produces no matches, while an unfiltered inventory page lists artifacts. Inventory responses default to 50 records and reject limits above 200.

The agent-facing `recommend` command is a decision aid over that search surface, not a broker. It rejects generic requests, ranks the complete relevant set, favors task-object, task-name, intent-coverage, and domain alignment over incidental generic matches, labels requested and candidate authority separately, and shows readiness blockers. Generic action words such as `create`, `new`, and `add` do not count as discriminating name alignment. Negative constraint clauses are not treated as requested capabilities, while useful lifecycle context such as a pending commit remains meaningful. Read-only candidates are preferred; write and destructive candidates are deferred. A recommendation never grants permission or performs setup or execution.

The marketplace index and materialized catalogue are separate structural evidence surfaces. An indexed plugin without a local manifest remains visible as `discovered=yes`, `present=no`, with unknown runtime state and no invented integration surfaces. This preserves strict accounting without treating catalogue materialization drift as a working capability or a malformed manifest.

## Evidence And Risk

`verified: yes` requires an explicitly imported, validated `capability-observation.v1` receipt that matches the current artifact fingerprint. Structural or declared metadata cannot become verified execution evidence. V1 uses an operator trust boundary and does not authenticate issuers cryptographically. Risk remains a metadata-derived heuristic; every displayed level must retain its reasons and source context.

Cached connector `isEnabled` and `isAccessible` values remain metadata hints. They do not prove installed, enabled, runnable, authenticated, or verified lifecycle state.

## OpenClaw Integration

The product reads allowlisted OpenClaw plugin manifests as a native local source. It does not read OpenClaw configuration, credentials, agent stores, sessions, logs, or channel state. Manifest presence and startup declarations do not prove runtime activation.

## Export

Redacted export is intended for reduced-data, team-local evidence. It is not described as anonymous or safe to publish. Existing files are protected unless `--force` is explicit.

## Reconnaissance Provenance

Seven product-recon handoff/model drafts are retained as a dated historical snapshot of commit `d79bcc6`. None is current product authority because later commits resolved material search, CLI, API, schema, export, dashboard, and receipt findings. The archive remains outside package contents; canonical contracts and live CLI evidence govern current work.

## Distribution And Licence

John selected the MIT License and the public repository identity `AyobamiH/capability-intelligence`. MIT permits use, modification, redistribution, sublicensing, and commercial use when the copyright and licence notice are retained, and supplies the software without warranty. The first independently verified npm release was `capability-intelligence@0.1.0`; its registry artifact hash matches the locally reviewed tarball. This decision does not approve a hosted launch or weaken runtime authority boundaries.

## Hosted Direction

The hosted architecture is deferred product research. No accounts, organisation roles, billing, remote workstation crawl, telemetry upload, or hosted import are implemented. A hosted prototype first requires a threat model, tenant and retention design, reviewed redacted-import contract, legal terms, and a separate product decision.

## Remaining Product Questions

- When multiple independent receipt producers exist, what issuer-authentication mechanism is proportionate?
- Which cached plugin version, if any, can be proven active without reading private runtime state?
- Should connector enabled flags remain lifecycle hints or move entirely to metadata?
- Which non-Chromium browsers become supported if the product is distributed?
- What operational support level is sustainable as public users exercise additional environments?


## Registry acceptance — 2026-10-10

`capability-intelligence@0.2.0` is independently confirmed on npm under `latest`. The registry tarball matches the reviewed GitHub asset and staged package; exact-version installation with a new cache, every CLI bin and registry-signature verification passed. See [release evidence](releases/npm-v0.2.0-evidence.json). Maintainer 2FA was preserved and the temporary publishing login was logged out and removed. Publication adds no production execution authority.
