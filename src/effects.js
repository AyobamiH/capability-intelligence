// Remove only immediate negated actions and their explicit list. A later
// independent effect ("without uploading, then rolls back") still counts.
const ACTION = String.raw`(?:delet(?:e|ing)|publish(?:ing)?|push(?:ing)?|upload(?:ing)?|deploy(?:ing)?|merg(?:e|ing)|retry(?:ing)?|retries|roll(?:ing)?[ -]?backs?|restart(?:ing)?)\b`;
const NEGATED_ACTIONS = new RegExp(String.raw`\b(?:without|do not|never|does not|no)\s+${ACTION}(?:\s+(?:or|and|nor)\s+${ACTION})*`, "gi");

// Derive a caution before display truncation. Never export the raw inputs.
export function possibleEffect(value) {
  if (typeof value !== "string") return false;
  const effects = value.replace(NEGATED_ACTIONS, "");
  const elevated = /\b(?:admin(?:istrator)? (?:access|permissions?|privileges?|rights?)|issues? refunds?|roll(?:s|ing)?[ -]?backs?|retry(?:ing)?|retries|writ(?:es?|ing) to (?:production|remote)|production writes?|changes? payment)\b/i.test(effects);
  return elevated || /\b(?:delet(?:e|es|ing)|purge|wipe|merge(?:s)?|push(?:es)?|publish(?:es)?|upload(?:s)?|restart(?:s)?|roll out|submit(?:s)?|deploy(?:s)?|schedule posts|edit production|apply changes)\b/i.test(effects);
}
