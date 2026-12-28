# Privacy And Safety

## Local First

Inventory runs locally and makes no network request. The local UI binds to loopback by default.

## Data Minimisation

Reports keep capability metadata and omit operational secrets. Raw connector IDs, application IDs, URLs containing private identifiers, server origins, authorization material, environment values, input payloads, and output payloads are never included.

## Redacted Export

`export --redacted` additionally removes source descriptions that may have been authored privately, removes relative source paths, source digests and connector names from metadata. Sensitive structural identifiers are replaced by stable opaque references to preserve graph joins. Names, categories, stable identifiers and relationships can still be identifying. The dashboard download uses the same reduction. Do not put private content into queries or public-facing metadata. Pattern checks cannot recognise every possible value.

Redaction is data minimisation, not anonymity and not approval for public distribution. New exports use owner-only permissions where supported. An existing path is preserved unless the operator supplies `--force`.

## SaaS Boundary

A future hosted control plane may receive only an explicitly generated redacted export. It must not remotely crawl a workstation and must not require uploading skill bodies, scripts, prompts, sessions, or credentials.

Observed receipts are explicit local inputs, not a newly scanned source. The v1 contract rejects arbitrary fields and secret-shaped values, limits file and record counts, emits no input path, and never copies or rewrites the receipt file. Receipts must not contain command output, prompts, source content, credentials, headers, tokens, or free-form notes.

No hosted import is implemented or approved. Before one exists, it requires a threat model, a reviewed import schema, retention and deletion rules, tenant isolation, and sample-export review.

The installed cache adapter uses fixed manifest locations only. It does not read integration configuration referenced by those manifests. Dependency hints are drawn from already displayable descriptions, not from probes of accounts, configuration or endpoints.

## Unsafe Source Handling

An adapter must fail closed when a source cannot be parsed safely. Coverage reports the failure without echoing file contents.
