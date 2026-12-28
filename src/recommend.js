import { rankedArtifactMatches } from "./query.js";
import { authorityAlignment, authorityClass, candidatePolicy, outcomeIntent } from "./recommend-policy.js";

export { authorityClass } from "./recommend-policy.js";

export function recommendCapability(inventory, outcome, options = {}) {
  const requestedOutcome = String(outcome || "").trim();
  const intent = outcomeIntent(requestedOutcome);
  const available = inventory.sources?.filter(source => source.status === "available").length ?? null;
  const coverage = {
    status: inventory.coverage?.status ?? "unknown",
    available, absent: inventory.sources?.filter(source => source.status === "absent").length ?? null,
    artifacts: inventory.artifacts.length,
    failures: inventory.coverage?.failures?.length ?? 0,
    limitation: inventory.coverage?.status === "failed"
      ? "Incomplete inventory: run capability doctor to review source failures. Better matches may be missing."
      : !inventory.artifacts.length
        ? "No metadata found. Check the source list with capability coverage and select the intended profile with --home."
        : "Only available allowlisted metadata was compared. Match confidence does not establish readiness.",
  };
  const boundary = [
    "No capability was installed, enabled, authenticated, or invoked.",
    "Execution requires a separate authority decision outside this recommendation.",
  ];

  // Avoid choosing a domain or operation that the operator did not specify.
  const focus = intent.rawTerms.filter(term => !["can", "could", "you", "would", "like", "please",
    "create", "generate", "prepare", "find", "show", "identify", "available", "inventory"].includes(term));
  const ambiguous = focus.every(term => ["application", "pack", "packs"].includes(term)) ||
    focus.every(term => ["documents", "processing"].includes(term));
  if (!requestedOutcome || !intent.rawTerms.length || ambiguous) {
    return {
      outcome: requestedOutcome,
      coverage,
      status: "outcome_too_broad",
      requiredAuthority: intent.requiredAuthority,
      automaticAction: false,
      recommendation: null,
      alternatives: [],
      deferred: [],
      nextSafeStep: "Specify the task, domain and output, for example a job application pack or text extraction from a PDF.",
      boundary,
    };
  }

  const recommendationQuery = [intent.primaryClause, ...intent.rawTerms, ...intent.conceptTerms].join(" ");
  const candidates = rankedArtifactMatches(inventory, { query: recommendationQuery })
    // Automatic hooks and manifest declarations are evidence for inspection,
    // not independently selectable substitutes for a provider.
    .filter(({ artifact }) => !artifact.metadata?.declarationKind && artifact.type !== "hook")
    .map((record) => candidateRecord(record, intent))
    .filter(record => record.matchEvidence.sufficient && record.artifact.lifecycle.present !== "no")
    .sort(compareCandidates);
  const selectable = uniqueCandidates(candidates.filter(candidate =>
    !candidate.matchEvidence.conflict && !["write", "destructive", "sensitive_access"].includes(candidate.authority)));
  const deferred = uniqueCandidates(candidates.filter(candidate =>
    candidate.matchEvidence.conflict || ["write", "destructive", "sensitive_access"].includes(candidate.authority)))
    .slice(0, options.deferredLimit || 5)
    .map(({ artifact, authority, matchEvidence }) => ({
      id: artifact.id, name: artifact.name, authority,
      reason: matchEvidence.conflict ? "Description indicates a possible external or destructive effect."
        : "Requires separate review of elevated authority.",
    }));
  const recommendation = selectable[0] || null;

  if (!recommendation) {
    return {
      outcome: requestedOutcome,
      coverage,
      status: "no_candidate",
      requiredAuthority: intent.requiredAuthority,
      automaticAction: false,
      recommendation: null,
      alternatives: [],
      deferred,
      nextSafeStep: deferred.length ? "Review deferred effects and permissions. No suitable lower-authority match was found."
        : "Check capability coverage and clarify the task. No suitable match was established.",
      boundary,
    };
  }

  const alternatives = selectable
    .filter(candidate => candidate.artifact.id !== recommendation.artifact.id &&
      candidate.matchEvidence.intentCoverage >= 0.3 &&
      candidate.matchEvidence.supported.length >= Math.max(1, recommendation.matchEvidence.supported.length * 0.6))
    .slice(0, options.alternativeLimit || 4);
  for (const selected of [recommendation, ...alternatives]) explainPrerequisites(selected, inventory);
  return {
    outcome: requestedOutcome,
    coverage,
    status: "candidate_found",
    confidence: confidence(recommendation),
    requiredAuthority: intent.requiredAuthority,
    automaticAction: false,
    recommendation,
    alternatives,
    deferred,
    nextSafeStep: nextSafeStep(recommendation),
    boundary,
  };
}

// A single explicitly named prerequisite can be compared with the snapshot.
// Names in prose are hints, never evidence of permission or operational access.
function explainPrerequisites(candidate, inventory) {
  const { artifact, blockers } = candidate;
  const references = artifact.description.matchAll(
    /(?:^|[.;]\s*)requires\s+([a-z0-9][a-z0-9_-]{0,78})(?=\s*(?:[.;]|$))/gi,
  );
  const hints = new Set();
  for (const [, name] of references) {
    if (!/[-_]/.test(name)) continue;
    hints.add(name.toLowerCase());
  }
  if (!hints.size) return;
  artifact.dependencyHints = [];
  for (const name of hints) {
    const matches = inventory.artifacts.filter(other => other.id !== artifact.id &&
      other.lifecycle.present === "yes" && other.name.toLowerCase() === name);
    const status = !matches.length ? "not_found" : matches.length === 1 ? "name_match" : "ambiguous";
    artifact.dependencyHints.push({ name, source: "description", status });
    const explanation = { not_found: "not found in this inventory", name_match: "name found; readiness is not proven",
      ambiguous: "multiple matching names; verify which is required" };
    blockers.push("Possible prerequisite " + name + ": " + explanation[status]);
  }
}

function candidateRecord({ artifact, score, matched }, intent) {
  const policy = candidatePolicy(artifact, matched, intent);
  const blockers = readinessBlockers(artifact.lifecycle);
  return {
    artifact: recommendationArtifact(artifact),
    queryScore: score,
    recommendationScore: score
      + readinessWeight(artifact.lifecycle)
      + policy.scoreAdjustment,
    matched,
    matchedMeaningfulTerms: [...new Set([
      ...policy.directTerms,
      ...policy.conceptTerms,
      ...policy.nameAlignedTerms,
    ])],
    matchEvidence: {
      supported: policy.supported,
      sufficient: policy.sufficient,
      conflict: policy.conflict,
      directTerms: policy.directTerms,
      conceptTerms: policy.conceptTerms,
      nameAlignedTerms: policy.nameAlignedTerms,
      nameCoverage: policy.nameCoverage,
      intentCoverage: policy.intentCoverage,
    },
    authority: policy.authority,
    authorityAlignment: authorityAlignment(intent.requiredAuthority.class, policy.authority),
    readiness: readinessState(artifact.lifecycle),
    blockers,
  };
}

function recommendationArtifact(artifact) {
  return {
    id: artifact.id,
    name: artifact.name,
    type: artifact.type,
    source: artifact.source,
    description: artifact.description,
    capabilities: artifact.capabilities,
    lifecycle: artifact.lifecycle,
    risk: artifact.risk,
    classificationEvidence: artifact.classificationEvidence,
    permissionLevel: artifact.metadata.permissionLevel ?? null,
    dependencies: artifact.metadata.provider ? [artifact.metadata.provider] : null,
  };
}

function readinessWeight(lifecycle) {
  if (lifecycle.verified === "yes") return 10;
  if (lifecycle.runnable === "yes") return 7;
  if (lifecycle.authenticated === "yes") return 5;
  if (lifecycle.enabled === "yes") return 4;
  if (lifecycle.installed === "yes") return 3;
  if (lifecycle.present === "yes") return 1;
  return 0;
}

function readinessState(lifecycle) {
  for (const state of ["verified", "runnable", "authenticated", "enabled", "installed", "present", "discovered"]) {
    if (lifecycle[state] === "yes") return state;
  }
  return "unknown";
}

function readinessBlockers(lifecycle) {
  const blockers = [];
  for (const state of ["installed", "enabled", "authenticated", "runnable", "verified"]) {
    if (lifecycle[state] === "unknown") blockers.push(`${state} is not proven`);
    else if (lifecycle[state] === "no") blockers.push(`${state} is known not ready`);
  }
  return blockers;
}

function confidence(candidate) {
  const evidence = candidate.matchEvidence;
  if (evidence.supported.length >= 2 && evidence.intentCoverage >= 0.5) return "high";
  if (evidence.nameAlignedTerms.length >= 1
    || evidence.directTerms.length >= 2
    || (evidence.directTerms.length && evidence.conceptTerms.length)) return "medium";
  return "low";
}

function nextSafeStep(candidate) {
  if (candidate.blockers.length) {
    return `Inspect the candidate, then prove its readiness gates: ${candidate.blockers.join("; ")}.`;
  }
  return "Inspect the candidate evidence, then invoke it only under a separate explicit authority decision.";
}

function uniqueCandidates(candidates) {
  const seen = new Set();
  return candidates.filter((candidate) => {
    const key = `${candidate.artifact.type}:${candidate.artifact.name.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function compareCandidates(left, right) {
  return right.matchEvidence.supported.length - left.matchEvidence.supported.length
    || Number(right.authorityAlignment === "compatible") - Number(left.authorityAlignment === "compatible")
    || right.recommendationScore - left.recommendationScore
    || right.queryScore - left.queryScore
    || left.artifact.name.localeCompare(right.artifact.name)
    || left.artifact.id.localeCompare(right.artifact.id);
}
