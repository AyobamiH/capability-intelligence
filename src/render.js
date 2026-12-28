export function renderSummary(inventory) {
  const lines = [
    "Capability Intelligence",
    `Coverage: ${inventory.coverage.status.toUpperCase()}`,
    `Artifacts: ${inventory.summary.artifacts}`,
    ...(!inventory.summary.artifacts ? ["No metadata found. Run capability coverage to check supported sources."] : []),
    `Sources: ${inventory.summary.sourcesAvailable} available, ${inventory.summary.sourcesAbsent} absent`,
    `Unlabelled plugin manifests retained: ${inventory.coverage.unlabelledManifests}`,
    "",
    "Artifact types",
  ];
  for (const [type, count] of Object.entries(inventory.summary.byType)) lines.push(`  ${type}: ${count}`);
  lines.push("", "Risk");
  for (const [risk, count] of Object.entries(inventory.summary.byRisk)) lines.push(`  ${risk}: ${count}`);
  if (inventory.coverage.failures.length) {
    lines.push("", "Coverage failures");
    for (const failure of inventory.coverage.failures) lines.push(`  - ${failure}`);
  }
  return lines.join("\n");
}

export function renderInventory(inventory) {
  const lines = [renderSummary(inventory), "", "Capabilities"];
  for (const artifact of inventory.artifacts) {
    const state = readinessLabel(artifact.lifecycle);
    lines.push(
      `${artifact.id}\n  ${artifact.name} [${artifact.type}] | ${state} | risk=${artifact.risk.level}`,
    );
  }
  return lines.join("\n");
}

export function renderSearch(results, query) {
  if (!results.length) return `No capability matches found for: ${query}`;
  const lines = [`Capability matches for: ${query}`, "Search matches only. Use capability recommend for authority and blockers."];
  for (const { artifact, score, matched } of results) {
    lines.push(
      `${artifact.id}\n  ${artifact.name} | score=${score} | ${readinessLabel(artifact.lifecycle)} | risk=${artifact.risk.level}\n  matched: ${matched.join(", ")}\n  Description: ${artifact.description || "Not supplied"}`,
    );
  }
  return lines.join("\n");
}

export function renderRecommendation(report) {
  const scope = "Source accounting: " + report.coverage.status + "; " + report.coverage.artifacts + " records, " + report.coverage.available + " available sources, " + report.coverage.absent + " absent. " + report.coverage.limitation;
  if (!report.recommendation) {
    return [
      `Recommendation: ${report.status.replaceAll("_", " ").toUpperCase()}`,
      scope,
      `Outcome: ${report.outcome || "not provided"}`,
      `Required authority: ${report.requiredAuthority.class}`,
      `Next safe step: ${report.nextSafeStep}`,
      ...report.boundary.map((item) => `Boundary: ${item}`),
    ].join("\n");
  }
  const candidate = report.recommendation;
  const lines = [
    `Recommendation for: ${report.outcome}`,
    `${candidate.artifact.name} (${candidate.artifact.id})`,
    scope,
    `  Description: ${candidate.artifact.description || "Not supplied"}`,
    `  Dependencies: ${candidate.artifact.dependencies?.join(", ") || "unknown"}`,
    `  Type: ${candidate.artifact.type}`,
    `  Match confidence: ${report.confidence}`,
    `  Required authority: ${report.requiredAuthority.class}`,
    `  Authority: ${candidate.authority}`,
    `  Authority alignment: ${candidate.authorityAlignment}`,
    `  Readiness: ${candidate.readiness}`,
    `  Evidence match: ${candidate.matchedMeaningfulTerms.join(", ")}`,
    `  Blockers: ${candidate.blockers.join("; ") || "none observed"}`,
    `Next safe step: ${report.nextSafeStep}`,
  ];
  if (report.alternatives.length) {
    lines.push("Alternatives");
    for (const alternative of report.alternatives) {
      lines.push(`  ${alternative.artifact.name} [${alternative.artifact.type}] authority=${alternative.authority}`);
    }
  }
  if (report.deferred.length) {
    lines.push(`Higher-authority candidates deferred: ${report.deferred.length}`);
  }
  report.boundary.forEach((item) => lines.push(`Boundary: ${item}`));
  return lines.join("\n");
}

export function renderUnlabelledPlugins(report) {
  const lines = [
    `Unlabelled plugin manifests: ${report.count}`,
    `At least one broad label inferred: ${report.inferredCount}`,
    `Purpose retained through category and description only: ${report.structuralCount}`,
  ];
  for (const record of report.records) {
    const surfaces = Object.entries(record.surfaces)
      .map(([name, count]) => `${name}=${count}`)
      .join(", ") || "none";
    lines.push(
      "",
      `${record.name} (${record.id})`,
      `  Category: ${record.manifestCategory || "uncategorised"}`,
      `  Broad capabilities: ${record.broadCapabilities.join(", ") || "not inferred"}`,
      `  Evidence: ${record.classificationEvidence}`,
      `  Surfaces: ${surfaces}`,
      `  Lifecycle: installed=${record.lifecycle.installed}; verified=${record.lifecycle.verified}`,
      `  Description: ${record.description}`,
    );
  }
  return lines.join("\n");
}

export function readinessLabel(lifecycle) {
  const states = ["verified", "runnable", "authenticated", "enabled", "installed", "present", "discovered"];
  for (const state of states) if (lifecycle[state] === "yes") return state;
  return "unknown";
}
