# Capability Intelligence · technical acceptance · 28 December 2026

**Keep alpha.** The local, read-only candidate passed these technical exercises. The public product still has demonstrated decision errors. No release, native macOS pass, external adoption or commercial result is implied. [Issue #5](https://github.com/AyobamiH/capability-intelligence/issues/5) remains open. This supplements [27 December](../2026-12-27/README.md), replacing the candidate bytes and strict host result only for the new revision. Earlier failures are historical evidence.

## Source and distribution

[Vision #1](https://github.com/AyobamiH/capability-intelligence/pull/1) → [0.2.0 preparation #2](https://github.com/AyobamiH/capability-intelligence/pull/2) → [publication record #3](https://github.com/AyobamiH/capability-intelligence/pull/3). Default main at 53b86cb0c4ed8e1fb52c4073a483be8d4e09ecd2; [#4](https://github.com/AyobamiH/capability-intelligence/pull/4) is open foundations work, outside this patch. [#6](https://github.com/AyobamiH/capability-intelligence/pull/6) extends e4638ceb76e1364650d015bc5e12913b446ce3b6. See its signed commit, exact checks and current merge status on GitHub.

- Registry: 0.1.0 and [0.2.0](https://www.npmjs.com/package/capability-intelligence/v/0.2.0), latest 0.2.0. Fresh tarball SHA-256 e78e2917d9c190a771be0870ee5c71cb0f36b1a272a9b13470b08ddb39e7a0f2; SHA-512 SRI equals the [publication record](../../releases/npm-v0.2.0-evidence.json). All 48 files match tag v0.2.0 at 3bad73601ed15f27239b1f73c23dcadc3f1e3daa. Two CLI aliases, no SDK export.
- Revised 0.2.1: [candidate hashes](candidate.json), SHA-256 21b5b936bce39553c5a3f8a7b83b6f1c04cd8681cf48aa18cb43e03dbd014c6e. All 50 packaged files match source. npm 11.21.3 on Linux and 11.8.0 on WEB WSL built identical bytes with prepack. SRI is calculated locally, not a registry statement. The evaluation files are outside the package.

## Independent operator

A separate technical reviewer worked from installed docs and commands, isolated prefixes, new caches and synthetic metadata. See [expectations](operator/expectations.json), [results](operator/acceptance.json) and [replay](operator/REPLAY.md). The reviewer fixed expected choices before testing, then disclosed failures to engineering. Subsequent scores are regression checks. This was an independent AI reviewer, not an unaffiliated human customer.

| Profile | Public 0.2.0 | Candidate 0.2.1 |
| --- | --- | --- |
| Mixed plugin discovery | 3/8 | 8/8 |
| Five decisions, mixed | 2/5 | 5/5 |
| Same five, skills | 4/5 | 5/5 |
| Same five, uniform Codex plugins | 4/5 | 5/5 |
| Missing warehouse dependency and broken cache | strict fails | strict fails, named hint missing, blocker and incomplete coverage shown |

Public mixed misses: admin instead of invoice viewer; no stock or rota result. Uniform metadata also exposed a rollback writer beating inspection. The candidate defers the two writers. Requested inspection is read-only; actual grant remains unknown. A name match on a prerequisite proves neither identity nor readiness. Always inspect coverage.status and blockers: recommend may exit 0 with partial data. Strict failure exits 1. No action is automatic.

The independently installed Linux Node 24.24.0/npm 11.21.3 registry package took 3,609 ms to install versus 584.5 ms for the supplied tarball. Median recommendation wall time across 16 calls was 96.5 vs 101.1 ms. Candidate install plus coverage, strict scan, scan and first correct inspection advice totalled 974.4 ms of command time. Separate README offline example passed. These timings exclude human setup and reading, are different distribution paths and are not speed claims.

[Original prompt set](../2026-12-27/cases.json) and [additional cases](../2026-12-27/release-customer.json) → [sealed replay](decisions.json). 16 requests × four profiles plus nine previously held-out prompts on the combined profile: 25 distinct prompts. Narrated local demo, repository inspection, deployment verification, website brief, site audit, search analysis, application pack, local files, social draft and document extraction all selected the expected skill in the combined profile (0.2.0: 1/10; ordinary 10/10). Overall 33 expected selections, 40 correct abstentions, zero wrong first choices or missed expected selections, no alternatives. Required authority matched on 33/33. Actual skill authority and all four operational gates remained unknown. 27 high and six medium matches; no statistical calibration, recall over arbitrary tools or task completion claim. Search is broader than advice. Explicit effects use bounded wording; for instance “Displays retry history” can be conservatively deferred.

## Installation and engineering gates

- Linux x64 Node 20.20.2/npm 10.9.11: npm ci with scripts, audit and funding disabled, test:portable 58/58, pack dry run; clean offline install, scan, ask and first correct source-lens recommendation in 807 ms including 539 ms installation, then uninstall with skill intact. Linux Node 24.24.0/npm 11.21.3: upgrade 0.2.0 → sealed candidate (409 ms, skill preserved), check 58/58, receipts:test 6/6, coverage and ask "create a product video" passed. See 27 December for the earlier 0.1.0 upgrade and registry installation evidence.
- Windows 11 build 26300, isolated offline global prefixes and fresh caches on WEB (Node 24.9.0/npm 11.10.0) and A5 Pro (24.24.0/11.21.3): both shims, no configuration, zero records, CRLF plus three plugin layouts (4/4), source-lens recommendation, expected failure on a genuinely missing manifest, uninstall with retained data. WEB native syntax and tests also passed 58/58 with no skips on Node 20.20.2 and 24.9.0.
- WEB WSL2 (24.13.1/11.8.0) ran install, portable, check, receipt tests, coverage, ask, dry run and pack successfully. Exact package installations, strict scans, video recommendations with automaticAction false and uninstalls passed there and on A5 Pro WSL2 (24.21.0/11.19.0). Counts below are aggregate allowlisted metadata only. A5 operational checks are not a substitute for the repository PR matrix.
- A separate code reviewer reproduced and rechecked conflicting summaries, explicit and negated rollback, administrative effects, declaration-only children of deferred providers, marketplace joins and separation of prose hints from structural dependencies. The reported blockers passed replay. No GitHub review approval is asserted.

## Evidence boundaries

[Controlled inventory](adapter-counts.json): 33/33 across 14 source ledgers. Seven skills, six plugins, two installations, three app declarations, three MCP declarations, two app tools, two connectors, two helpers, one command, provider, route, schema, template and documentation control each. Two unlabelled manifests retained. See test/helpers/fixture-home.js and the command fixture in test/customer-acceptance.test.js. Missing, malformed, linked, conflicting and ambiguous manifests stay visible as failures. A marketplace listing alone is not a local installation.

Strict snapshot: Linux 344 records (2 available, 12 absent), WEB WSL 8,907 (14/0), A5 Pro WSL 926 (7/7). These counts reconcile the detected metadata, not everything that could exist. The previous five failures per affected profile were four root and one Claude manifest. On the Linux profile the additional 69 records were five installations, 61 skills, one agent and two integration declarations. No referenced configurations were opened. An installed plugin does not prove its app or server installed. A cached version is not necessarily active (CI-009). No safe runtime selector was established.

The six receipt tests cover matching current observations, changed content or path, stale and unmatched observations, malformed/unsafe input, failed and conflicting observations and latest evidence. No observation means no upgrade; structural filenames cannot prove matching content. Operator-selected local evidence only, no issuer authentication, remote code verification or continuous readiness claim. CI-008 remains contingent on multiple producers.

Synthetic privacy tests trapped unexpected metadata reads, network and process attempts. No planted sensitive marker was observed across the exercised CLI, JSON, errors, API, diagnostics or redacted reports. No capability was invoked. The reviewer’s two candidate exports were mode 0600. Redaction retains labels and IDs. Review them before sharing; never assume anonymity.

[Browser evidence](browser.json): Chromium desktop and mobile, 320/1440 repository audit, keyboard, inspection, filter/reset, failed initial request and retry, missing source, empty profile, same-port restart, GET and CLI comparison, cross-site rejection. No axe violations on the tested decision views. No full accessibility certification.

## Portfolio GTM demonstration

Use [desktop](decision.png), [phone](mobile.png) and [empty](empty.png) alongside the [advisory response](recommendation.json) and [redacted inventory](inventory-redacted.json). All fixtures are synthetic. Show how a narrated demo request leads to a local draft option, evidence, unknown permissions and readiness checks. Contrast release inspection with a tool able to retry or roll back. This shows how to investigate before acting; no video creation, installation of a discovered capability, deployment, adoption or business impact is demonstrated. Attribute to 0.2.1 candidate only.

Before release: require exact-head platform validation and reviewed integration; compare a clean pack from the integrated source byte for byte, use the established maintainer-controlled npm flow with 2FA, verify registry bytes and repeat independent installation and first use. Re-evaluate any changed package. No publication or credential change in this exercise.
