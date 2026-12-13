import { FIELD_BY_KEY, normalizeCategory } from "../rules/fields";
import { isHttpUrl, isYearMonth } from "./helpers";
import type { Battery } from "./types";

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** A safe formatting fix for one value, or null. Never changes a value's meaning. */
export function suggestFix(key: string, raw: string): string | null {
  const f = FIELD_BY_KEY[key];
  const value = raw.trim();
  if (!f || value === "") return null;
  switch (f.kind) {
    case "yearMonth": {
      if (isYearMonth(value)) return null;
      let m = /^(\d{4})[-/.](\d{1,2})(?:[-/.]\d{1,2})?$/.exec(value);
      if (m && Number(m[2]) >= 1 && Number(m[2]) <= 12) return `${m[1]}-${m[2].padStart(2, "0")}`;
      m = /^(\d{1,2})[-/.](\d{4})$/.exec(value);
      if (m && Number(m[1]) >= 1 && Number(m[1]) <= 12) return `${m[2]}-${m[1].padStart(2, "0")}`;
      m = /^([A-Za-z]{3,9})\.?\s+(\d{4})$/.exec(value);
      if (m) {
        const i = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
        if (i >= 0) return `${m[2]}-${String(i + 1).padStart(2, "0")}`;
      }
      return null;
    }
    case "category": {
      const c = normalizeCategory(value);
      return c && c !== value ? c : null;
    }
    case "yesno": {
      const s = value.toLowerCase();
      const out = ["yes", "y", "true", "1"].includes(s) ? "Yes" : ["no", "n", "false", "0"].includes(s) ? "No" : null;
      return out && out !== value ? out : null;
    }
    case "url": {
      if (isHttpUrl(value)) return null;
      if (!/\s/.test(value) && /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(value)) return `https://${value}`;
      return null;
    }
    case "number":
    case "percent":
    case "integer": {
      // "95%" or "412 kg": drop a trailing unit marker only when what remains is a plain number.
      const m = /^([-+]?\d+(?:\.\d+)?)\s*(%|kg|ah|v|w|°c|c|ohm|months?|cycles?)$/i.exec(value);
      return m ? m[1] : null;
    }
    default:
      return null;
  }
}

export interface Fix {
  index: number;
  key: string;
  from: string;
  to: string;
}

export function allFixes(batteries: Battery[]): Fix[] {
  const out: Fix[] = [];
  batteries.forEach((b, index) => {
    for (const key of Object.keys(b)) {
      const to = suggestFix(key, b[key] ?? "");
      if (to !== null) out.push({ index, key, from: b[key], to });
    }
  });
  return out;
}

export function applyFixes(batteries: Battery[], fixes: Fix[]): Battery[] {
  const next = batteries.map((b) => ({ ...b }));
  for (const f of fixes) next[f.index][f.key] = f.to;
  return next;
}
