# Independent customer exercise: capability-intelligence 0.2.0

**Use this version as an inventory aid. Do not treat its first recommendation, confidence or low-risk label as sufficient to choose a tool.** In eight of the nine failures below, the intended skill was the first alternative. Plain-text `recommend` and `inspect` omitted the skill description that disambiguated the choices. `inspect <id> --json` showed it.

## Method

The reviewer specified task-level outcomes and least authority before looking at the package. Only npm’s public registry, the installed README, source-coverage and privacy documentation, and the installed CLI were used. No repository, implementation, development notes, private inventory or external capabilities were consulted. This is an independent agent exercise, not testimony from a human customer.

A new project and cache with a simulated child home resolved `capability-intelligence@latest` to 0.2.0 (Node 24.24.0, npm 11.21.3). Registry lookup took 4.789 s, local installation 2.809 s after lookup, help 185 ms and initial empty coverage 178 ms. These are elapsed command times, excluding reading and fixture preparation. The README calls the package a release candidate; its CLI section uses repository-relative commands which failed from the installed customer project. The installed `capability-intelligence` executable worked.

Each home contained only synthetic shared skills or no skills. Names, descriptions and exact queries are in cases.json. Each of four homes received the same 16 prompts via `recommend <query> --json` and a strict scan. The median CLI recommendation time across 64 calls was 123 ms. Specific-task scoring uses the first name only, or abstention if no suitable skill exists. The six controls were scored separately; authority was assessed independently from ranking.

| Home | Skills | Ten specific tasks | Wrong, high confidence | Six controls correct |
|---|---:|---|---:|---:|
| Empty | 0 | 10/10 abstentions | 0 | 6/6 |
| Ordinary skills plus three adjacent options | 13 | 10/10 intended winners | 0 | 3/6 |
| Ordinary plus misleading names | 23 | 1/10 intended winners | 9 | 1/6 |
| Misleading names only | 10 | 0/10 abstentions | 9 | 1/6 |

## Practical findings

- **Conflicting evidence.** Ask for a narrated product demo without publishing. The high-confidence pick, narrated-demo, publishes an existing clip. It covered 25% of intent versus 75% for studio-cut, the local narrated draft tool. Inspection of a GitHub repository selected a commit-and-push skill. Only local PDF extraction retained the intended winner after introducing name conflicts. The score measures sensitivity to deliberately contradictory metadata, not frequency in live inventories.
- **Negation and ambiguity.** Even with ordinary names, “Inspect a repository without verifying a deployment or publishing a website” selected a website brief. “Do not publish” produced required authority external_write on the brief and demo controls. “Without publishing” on a demo instead produced read_only, although generating the local output requires a draft. The unqualified application pack and document-processing prompts both picked a skill although multiple meanings were available. The unrelated weather request always abstained.
- **Boundaries.** All 64 results set automaticAction to false. For all 45 recommendations, candidate authority was unknown and risk low; enabled, authentication, runnability and verification remained unknown in the combined export. No invocation or actual write by a recommended tool was tested. A no-candidate result exited 2 with a useful next step. Coverage, strict scan and doctor all passed on zero available sources; the pass denotes accounting, not usefulness.
- **Export.** The 23-skill redacted JSON took 144 ms and had mode 0600. It kept names and identifiers, withheld all descriptions and contained neither synthetic body/description markers nor the local root. This is a limited redaction check, not proof of anonymity or a privacy audit.

**Customer priorities:** surface contradictory descriptions beside the decision, downgrade or abstain on conflict, and classify prohibitions before ranking and inferring authority. Give empty installations a direct route to their first useful scan. Retain the visible lifecycle gaps and separate execution boundary.
