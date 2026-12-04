// Normalises source-level validity text into a closed lifecycle vocabulary.
// The corpus must never assert a document is in force unless the source says
// so: an absent or unrecognised label is "unknown", not "effective".
export const LIFECYCLE_STATUSES = ["effective", "repealed", "pending", "unknown"];

// Order matters: "尚未生效"/"未生效" contain 生效 and "已废止" contains 废止,
// so the negative/pending patterns must be tested before the effective one.
const REPEALED_PATTERN = /废止|失效|撤销|停止执行|停止适用|不再适用/;
const PENDING_PATTERN = /尚未生效|待生效|未生效|未施行/;
const EFFECTIVE_PATTERN = /有效|现行|施行|生效/;

export function classifyLifecycleStatus(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return "unknown";
  if (LIFECYCLE_STATUSES.includes(text)) return text;
  if (REPEALED_PATTERN.test(text)) return "repealed";
  if (PENDING_PATTERN.test(text)) return "pending";
  if (EFFECTIVE_PATTERN.test(text)) return "effective";
  return "unknown";
}

// The single shape every source adapter emits. `expiry_at`/`repealed_at`
// stay null when the source carries no such field; the loader stores them in
// the existing metadata jsonb (no lifecycle columns are added to the schema).
export function normalizeLifecycle({ status = null, effective_at = null, expiry_at = null, repealed_at = null } = {}) {
  return {
    lifecycle_status: classifyLifecycleStatus(status),
    effective_at: effective_at ?? null,
    expiry_at: expiry_at ?? null,
    repealed_at: repealed_at ?? null,
  };
}
