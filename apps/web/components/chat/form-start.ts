import type { CardField } from "@amax/core";

export function startOf(f: CardField, given: unknown) {
  if (f.kind !== "chips" || given === undefined) return given ?? f.value;
  const listed = (v: unknown) => f.options.some((o) => o.value === String(v));
  if (listed(given) || f.other) return given;
  return f.value && listed(f.value) ? f.value : "";
}
