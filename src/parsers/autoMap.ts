import { FIELDS } from "../rules/fields";

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Matches file headers to field keys by key, label or alias. Each header is used once. */
export function autoMap(headers: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  const used = new Set<string>();
  const normHeaders = headers.map((h) => ({ h, n: norm(h) }));
  // First pass: exact key or label. Second pass: aliases.
  for (const pass of [0, 1]) {
    for (const f of FIELDS) {
      if (map[f.key]) continue;
      const names = pass === 0 ? [norm(f.key), norm(f.label)] : f.aliases.map(norm);
      const hit = normHeaders.find((x) => !used.has(x.h) && names.includes(x.n));
      if (hit) {
        map[f.key] = hit.h;
        used.add(hit.h);
      }
    }
  }
  return map;
}

/** Applies the mapping and returns batteries keyed by field key. Columns that were not mapped are empty. */
export function applyMapping(rows: Record<string, string>[], mapping: Record<string, string>): Record<string, string>[] {
  return rows.map((r) => {
    const b: Record<string, string> = {};
    for (const f of FIELDS) b[f.key] = mapping[f.key] ? (r[mapping[f.key]] ?? "").toString().trim() : "";
    return b;
  });
}
