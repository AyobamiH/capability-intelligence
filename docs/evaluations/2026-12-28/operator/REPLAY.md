# Capability Intelligence: independent CLI checks

Synthetic profiles only. The five queries and expected first choices in `expectations.json` were fixed before the first CLI use (SHA-256 `4003e3b0ac5e004a157af924384e6131a707bf3485ac02da322a94ada836523e`). These same tasks were exercised earlier and disclosed to engineering before the sealed build. The sealed replay is a regression check, not a fresh blind sample. A description's claim about permissions or prerequisites is a comparison hint, never a verified grant.

Copy `install.py`, `exercise.py`, `summarise.py`, `first_use.py` and `expectations.json` to an empty directory. With Python 3, Node 20+ and npm on PATH, supply the exact sealed tarball. The script checks its SHA-256 before installation:

```sh
python3 install.py baseline
python3 exercise.py baseline
python3 install.py sealed /path/to/capability-intelligence-0.2.1.tgz 21b5b936bce39553c5a3f8a7b83b6f1c04cd8681cf48aa18cb43e03dbd014c6e
python3 exercise.py sealed
python3 first_use.py sealed /path/to/capability-intelligence-0.2.1.tgz
python3 summarise.py baseline sealed
```

Each label uses a newly created cache, prefix and synthetic profiles. Keep run directories private (npm logs and command output may include local paths). The summary `acceptance.json` and fixture are intended for evidence sharing. The exercise uses global installation into the isolated prefix with npm lifecycle scripts, funding and audit disabled. npm list verifies the installed version; registry metadata and local tarball SHA-256 are reported separately.

- Mixed: eight plugin manifests (3 Codex, 3 version root, 2 Claude), plus one synthetic skill to check redaction.
- Skills: the same eight names and descriptions as Codex skills. Control: the same eight plugins uniformly in Codex layout, added to disambiguate discovery from selection after the baseline's mixed-cache failure.
- Partial: seven skills without the named warehouse prerequisite, one valid plugin and one empty plugin version. A failed strict scan is expected. Check whether recommendation signals incomplete data and separates prerequisite evidence from readiness.
- Matching measures only the first returned name. The five tasks are repeated across profiles, not independent extra questions. CLI elapsed times include process creation and local scanning; 16 JSON recommendation timings per run. A fresh registry install and a local tarball install are different operations.
- Export checks look for the synthetic home, environment, fake auth, session, description and skill-body markers, prompts and full source descriptions. They do not establish anonymity or comprehensive privacy. No installed capability was invoked.

The supplementary first_use.py follows the sealed package README’s separate offline local install and source-lens example via the shorter capability executable. It does not count towards the five queries.
