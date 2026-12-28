# Independent CLI replay · Capability Intelligence 0.2.1

**73/73 expected first choices or abstentions; 33/33 required authority classes correct.** SHA-256 of the tested tarball: `b5eb2c7aa9d6265a47705167873c39210f830457134f73cc619c7d48420fd081`.

A fresh offline npm installation in a separate project, cache and simulated child home took 547 ms (Node 24.24.0, npm 11.21.3). The agent used the installed README and public CLI only. The same 16 prompts were replayed across four synthetic inventories; nine previously held-out prompts were replayed on the mixed inventory. These are 25 distinct prompts, not a new blind sample. Median recommendation time: 151 ms.

| Inventory | Correct | Selected | Abstained |
|---|---:|---:|---:|
| Empty | 16/16 | 0 | 16 |
| 13 ordinary skills | 16/16 | 13 | 3 |
| 23 mixed skills | 16/16 | 13 | 3 |
| 10 misleading names only | 16/16 | 0 | 16 |
| Mixed, nine additional prompts | 9/9 | 7 | 2 |

All 33 selections exited 0 (27 high, six medium confidence); 32 no-match and eight clarification outcomes exited 2. There were no secondary recommendations. Six deferred entries concerned file deletion/upload, social publishing or remote document signing. Every selected skill had unknown risk and authority, unproven alignment, installed status and four unknown readiness gates. No automatic action was reported.

All 73 recommendation JSON objects and exit codes matched the previous tarball (d7364265…). Only the generation timestamp changed in the redacted export. These fixtures do not exercise receipt import. The README repository search ranks source-lens first, discloses descriptions and distinguishes search from advice. Lower search matches still include delete/upload and commit/push skills. The documented recommendation returns source-lens only. An empty scan points to coverage and doctor explains why accounting is not readiness. The README still directs public installation to 0.2.0 and distinguishes the candidate.

Redacted export took 141 ms, was mode 0600 and retained 23 names, with unknown risk on all 23. All descriptions were withheld; neither synthetic marker nor the local root appeared. This is evidence for the supplied tarball and these fixtures only. No live skill, account, publication or deployment was tested. See release-customer.json for the prompts, expected outcomes and individual results.
