# Product Contract

## Positioning

Capability Intelligence is an environment and outcome-readiness layer for agent-powered work.

It does not replace:

- a skill or plugin registry;
- a package manager;
- an MCP gateway;
- an autonomous workflow engine;
- an evidence verifier.

It consumes metadata from those systems and explains what a specific environment can plausibly do now.

## Core Truth Rules

1. Discovered is not installed.
2. Installed is not enabled.
3. Enabled is not authenticated.
4. Authenticated is not runnable.
5. Runnable is not verified.
6. Manifest claims are declared evidence.
7. Classification derived from files or language is inferred evidence.
8. Cached tool definitions are not proof that a connector is currently reachable.
9. Missing metadata remains unknown and visible.
10. No default command invokes an external capability.
11. Outcome search requires a positive lexical or concept match; readiness may rank relevant results but never creates relevance.
12. CLI commands reject unsupported options, repeated singleton options, and risk levels outside the documented risk model before scanning source metadata.
13. Unlabelled plugin manifests remain directly inspectable with their safe descriptions, categories, inferred broad labels, integration surfaces, and unknown runtime states.
14. OpenClaw plugin manifests prove structural presence only; they do not prove enablement, authentication, runnability, or successful execution.
15. Inventory browsing and outcome search share one deterministic query implementation, but an empty outcome search remains a no-match rather than an unfiltered inventory.
16. Loopback inventory responses are bounded to 200 artifacts per request and default to 50.
17. Export never overwrites an existing path unless `--force` is explicit.
18. Cached connector enabled and accessible flags remain metadata hints and never prove lifecycle enablement or runnability.
19. Observed receipts are accepted only from an explicit bounded file, must match the current artifact fingerprint, and never invoke or mutate a capability.
20. A v1 receipt import is an operator trust boundary, not cryptographic issuer authentication.
21. Capability recommendation requires a concrete outcome and at least one meaningful matched term.
22. Recommendation prefers task-level and lower-authority candidates, exposes lifecycle gaps, and never turns relevance into execution authority.
23. Write and destructive candidates are deferred from automatic selection; no recommendation installs, enables, authenticates, or invokes a capability.
24. Recommendation reports the authority demanded by the outcome separately from authority proven for a candidate; unknown alignment remains visible.
25. Display pagination cannot remove a relevant candidate before recommendation policy runs, and constraint clauses cannot inflate confidence or redirect capability selection.
26. Recommendation may normalize common agent-work inflections and derive bounded context terms, but exact task-name coverage must outrank incidental matches to generic route or local-work words.
27. Intent authority must classify common inspection verbs separately from local artifact-producing verbs; candidate authority remains independently unknown until source evidence proves it.
28. Every marketplace index record remains represented even when its plugin manifest is not materialized; such a placeholder is discovered but `present=no` and exposes no invented surfaces or lifecycle readiness.
29. Generic action words in capability names cannot outweigh the requested task object; recommendation reports intent coverage so broader context matches remain inspectable.
30. Explicit local artifact actions such as add, animate, capture, and turn require local-write authority, while plugin/app/connector permission-setting changes and mutations to named external-app content require external-write authority.
31. Every recommendation outcome, including abstention, reports source accounting and limits. Confidence concerns lexical fit only. Contrary effects and high-authority matches require separate review.
32. Cached versions do not establish the active version. A matching manifest is not proof that catalogue children or declared app and MCP integrations are installed. Automatic hooks and bare integration declarations are inventory evidence, not independent choices. Structural file names cannot establish a current content match for receipt overlays.
33. API advice and redacted download share the CLI policy. Only loopback GET requests are supported; restart to refresh the snapshot.
34. A cache revision and a manifest version are different evidence. Alternate plugin layouts must corroborate identity and version. Multiple candidate manifests are a visible ambiguity, not a precedence rule.
35. A skill provider link is structural. An explicitly named dependency in prose is a hint: no match, one name match and multiple matches all leave operational readiness unproven. Descriptions indicating rollback, production writes or administrator privileges warrant deferral, not a permission grant.

## Artifact Types

- plugin
- skill
- app tool
- connector
- hook
- agent
- command
- helper script
- workflow route
- schema
- template
- documentation control
- resource provider
- user interface
- workflow
- plugin installation
- app integration
- MCP server

## Capability Evidence

Capability statements carry one of:

- `declared`: explicitly stated by a manifest or tool annotation;
- `structural`: proven by a file or component being present;
- `inferred`: derived conservatively from metadata or naming;
- `observed`: supplied by a future validated execution receipt;
- `unknown`: insufficient evidence.

Only observed evidence may move a capability to `verified=yes`.

For `capability-observation.v1`, observed evidence means the latest explicit receipt for the current artifact passed the required identity, invocation, expected-outcome, and no-secret-output checks. A latest matching failed receipt yields `verified=no`; unmatched or stale receipts leave lifecycle state unchanged.

## Hard Cutover Acceptance

- All discovered plugin manifests are represented.
- All plugin-bundled `SKILL.md` files are represented.
- Manifests without standard capability labels are retained and counted.
- Local Codex, Agents, and Claude skills are represented.
- Cached tool definitions are represented without raw connector identifiers.
- Cached connector records are de-duplicated and represented without install URLs or IDs.
- Coding workflow library resources are represented without copying their implementation.
- Coverage can distinguish absent source roots from adapter failures.
- Strict mode fails on silent loss, parse failures, unsafe output, or source count mismatch; known marketplace entries with absent manifests are represented explicitly instead of being silently dropped or treated as malformed.
- Nested lifecycle, evidence, risk, source-accounting, graph, finding, and coverage shapes are schema constrained and runtime validated.
- The dashboard exposes bounded inventory, evidence detail, diagnostics, and host differences without adding mutation routes.
