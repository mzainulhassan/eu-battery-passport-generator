import { FIELDS } from "../rules/fields";
import { SOURCES } from "../rules/sources";
import type { RuleInfo } from "./types";

const GUIDE = `Commission guidance v4 and ${"Regulation (EU) 2023/1542"}`;

const fixed: RuleInfo[] = [
  { id: "REQ-category", title: "Battery category present", severity: "error", basis: "official", source: `${GUIDE}, data point 6 (Annex VI A(2))` },
  { id: "REQ-model-or-batch", title: "Model identifier or batch/serial number given", severity: "error", basis: "official", source: `${GUIDE}, data point 7 (Annex VI A(2)): at least one` },
  { id: "FMT-CAT", title: "Category is EV, LMT or INDUSTRIAL", severity: "error", basis: "tool", source: "Tool: three category words used to choose the applicable fields" },
  { id: "FMT-NUM", title: "Numeric fields contain numbers", severity: "error", basis: "tool", source: "Tool check" },
  { id: "RNG-POS", title: "Weight, capacity, voltage, power and similar are greater than 0", severity: "error", basis: "tool", source: "Tool check" },
  { id: "RNG-PCT", title: "Percentages are between 0 and 100", severity: "error", basis: "tool", source: "Tool check" },
  { id: "RNG-INT", title: "Cycle count and warranty months are whole numbers", severity: "error", basis: "tool", source: "Tool check" },
  { id: "FMT-DATE", title: "Date of manufacture is YYYY-MM", severity: "error", basis: "tool", source: "Tool check (the guidance asks for month and year)" },
  { id: "FMT-DATE-FUTURE", title: "Date of manufacture is not in the future", severity: "warning", basis: "tool", source: "Tool check" },
  { id: "FMT-URL", title: "Links are full web addresses", severity: "error", basis: "tool", source: "Tool check" },
  { id: "FMT-URL-HTTPS", title: "Links use https", severity: "warning", basis: "tool", source: "Tool check" },
  { id: "FMT-EMAIL", title: "Email looks like an email address", severity: "error", basis: "tool", source: "Tool check" },
  { id: "FMT-YESNO", title: "Marking field is Yes or No", severity: "error", basis: "tool", source: "Tool check" },
  { id: "FMT-ID", title: "Unique identifier is safe in a web address", severity: "warning", basis: "tool", source: "Tool check. The standards for the identifier (ISO/IEC 15459 series or equivalent, EN 18219/EN 18220) are not checked." },
  { id: "DUP-ID", title: "Each battery has its own unique identifier", severity: "error", basis: "tool", source: "Tool check based on Article 77(3) (identifier attributed per battery)" },
  { id: "DUP-URL", title: "Identifiers do not share a web address", severity: "error", basis: "tool", source: "Tool check: the QR code address is built from the identifier" },
  { id: "CMP-VOLT", title: "Minimal <= nominal <= maximum voltage", severity: "error", basis: "tool", source: "Tool check" },
  { id: "CMP-TEMP", title: "Lowest temperature is below the highest", severity: "error", basis: "tool", source: "Tool check" },
  { id: "CMP-RTE", title: "Efficiency at 50% of cycle life is not above the initial efficiency", severity: "warning", basis: "tool", source: "Tool check" },
  { id: "SCOPE-IND", title: "Industrial battery above 2 kWh (estimated)", severity: "warning", basis: "tool", source: "Scope is from Article 77(1); the energy estimate (V x Ah) is a tool approximation" },
];

const generated: RuleInfo[] = FIELDS.flatMap((f) => {
  const out: RuleInfo[] = [];
  const levels = new Set(Object.values(f.req));
  if (f.key === "category") return out;
  if (levels.has("M"))
    out.push({ id: `REQ-${f.key}`, title: `${f.label} present`, severity: "error", basis: "official", source: `${GUIDE}, data point ${f.no} (${f.ref})` });
  if (levels.has("C") && f.key !== "model_id" && f.key !== "batch_or_serial")
    out.push({ id: `COND-${f.key}`, title: `${f.label} present where it applies`, severity: "warning", basis: "official", source: `${GUIDE}, data point ${f.no} (${f.ref}), conditional` });
  return out;
});

export const CATALOG: RuleInfo[] = [...generated, ...fixed];
export const SOURCE_LIST = [SOURCES.regulation, SOURCES.guidance];

export function ruleInfo(id: string): RuleInfo | undefined {
  return CATALOG.find((r) => r.id === id);
}
