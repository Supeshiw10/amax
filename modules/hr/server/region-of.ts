export const COUNTRY: Record<string, string> = { "sri lanka": "LK", australia: "AU" };

type Named = { id: string; name: string; country: string };

export function regionFor<R extends Named>(regions: R[], entity?: string): R | undefined {
  const key = entity?.trim().toLowerCase();
  if (!key) return undefined;
  const exact = regions.filter((r) => r.id.toLowerCase() === key || r.name.toLowerCase() === key);
  if (exact.length) return exact.length === 1 ? exact[0] : undefined;
  const code = (COUNTRY[key] ?? key).toLowerCase();
  const byCountry = regions.filter((r) => r.country.toLowerCase() === code);
  return byCountry.length === 1 ? byCountry[0] : undefined;
}
