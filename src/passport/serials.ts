import type { Battery } from "../validate/types";

/** One battery per serial number, copying everything else from a template. Existing identifiers are skipped. */
export function serialCopies(template: Battery, serials: string, prefix: string, existing: Battery[]): Battery[] {
  const used = new Set(existing.map((b) => (b.unique_id ?? "").trim().toLowerCase()));
  const out: Battery[] = [];
  for (const serial of serials.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean)) {
    const unique_id = `${prefix}${serial}`;
    if (used.has(unique_id.toLowerCase())) continue;
    used.add(unique_id.toLowerCase());
    out.push({ ...template, unique_id, batch_or_serial: serial });
  }
  return out;
}
