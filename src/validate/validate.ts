import { CATEGORY_LABEL, FIELDS, normalizeCategory, type Category, type FieldDef } from "../rules/fields";
import { currentYearMonth, isEmail, isHttpUrl, isUrlSafeId, isYearMonth, num, slugOf } from "./helpers";
import type { Battery, BatteryResult, Issue } from "./types";

const v = (b: Battery, key: string): string => (b[key] ?? "").trim();

/** Required level of a field for a battery. With an unknown category only fields mandatory for all three count. */
function reqLevel(f: FieldDef, cat: Category | null): "M" | "C" | "O" | "-" {
  if (cat) return f.req[cat];
  const levels = new Set(Object.values(f.req));
  if (levels.size === 1) return f.req.EV;
  return levels.has("M") && !levels.has("-") && !levels.has("C") ? "M" : "O";
}

export function categoryOf(b: Battery): Category | null {
  return normalizeCategory(v(b, "category"));
}

export function batteryLabel(b: Battery, index: number): string {
  return v(b, "unique_id") || `(row ${index + 2})`;
}

function checkFormat(f: FieldDef, value: string, out: Issue[]) {
  const add = (ruleId: string, message: string, severity: Issue["severity"] = "error") =>
    out.push({ ruleId, severity, field: f.key, message });
  switch (f.kind) {
    case "number":
    case "percent":
    case "integer": {
      const n = num(value);
      if (n === null) return add("FMT-NUM", `${f.label} must be a number${f.unit ? ` in ${f.unit}` : ""}. Found "${value}".`);
      if (f.kind === "integer" && !Number.isInteger(n)) add("RNG-INT", `${f.label} must be a whole number. Found ${value}.`);
      if (f.kind === "percent" && (n < 0 || n > 100)) add("RNG-PCT", `${f.label} is a percentage between 0 and 100. Found ${value}.`);
      const mayBeNegative = f.key.startsWith("storage_temp");
      const mayBeZero = f.kind === "percent" || f.key === "discharge_crate";
      if (!mayBeNegative && f.kind !== "percent" && (n < 0 || (n === 0 && !mayBeZero)))
        add("RNG-POS", `${f.label} must be greater than 0. Found ${value}.`);
      return;
    }
    case "yearMonth":
      if (!isYearMonth(value)) return add("FMT-DATE", `${f.label} must be written YYYY-MM, for example 2027-03. Found "${value}".`);
      if (value > currentYearMonth()) add("FMT-DATE-FUTURE", `${f.label} (${value}) is in the future. Check it.`, "warning");
      return;
    case "url":
      if (!isHttpUrl(value)) return add("FMT-URL", `${f.label} must be a full web address starting with https://. Found "${value}".`);
      if (value.toLowerCase().startsWith("http://")) add("FMT-URL-HTTPS", `${f.label} uses http. Prefer https.`, "warning");
      return;
    case "email":
      if (!isEmail(value)) add("FMT-EMAIL", `${f.label} does not look like an email address.`);
      return;
    case "yesno":
      if (!/^(yes|no)$/i.test(value)) add("FMT-YESNO", `${f.label} must be Yes or No. Found "${value}".`);
      return;
    case "category":
      if (!normalizeCategory(value)) add("FMT-CAT", `Battery category must be EV, LMT or INDUSTRIAL. Found "${value}".`);
      return;
    default:
      return;
  }
}

/** Validates every battery. `index` is the position, used for labels and duplicate detection. */
export function validateAll(batteries: Battery[]): BatteryResult[] {
  const idCount = new Map<string, number>();
  for (const b of batteries) {
    const id = v(b, "unique_id");
    if (id) idCount.set(id, (idCount.get(id) ?? 0) + 1);
  }
  // Different identifiers can still map to one web address ("A B" and "A_B").
  const address = (id: string) => slugOf(id).toLowerCase();
  const sharers = new Map<string, Set<string>>();
  for (const id of idCount.keys()) sharers.set(address(id), (sharers.get(address(id)) ?? new Set()).add(id));
  return batteries.map((b, index) => {
    const id = v(b, "unique_id");
    return validateOne(b, index, (idCount.get(id) ?? 0) > 1, id !== "" && sharers.get(address(id))!.size > 1);
  });
}

export function validateOne(b: Battery, index: number, duplicateId = false, sharedAddress = false): BatteryResult {
  const issues: Issue[] = [];
  const cat = categoryOf(b);

  if (v(b, "category") === "") {
    issues.push({ ruleId: "REQ-category", severity: "error", field: "category", message: "Battery category is required (EV, LMT or INDUSTRIAL). Without it the tool cannot tell which fields apply." });
  }

  for (const f of FIELDS) {
    if (f.key === "category") continue;
    const value = v(b, f.key);
    const level = reqLevel(f, cat);
    if (value === "") {
      if (f.key === "model_id" || f.key === "batch_or_serial") continue; // handled as a pair below
      if (level === "M") issues.push({ ruleId: `REQ-${f.key}`, severity: "error", field: f.key, message: `${f.label} is required${cat ? ` for ${CATEGORY_LABEL[cat].toLowerCase()}s` : ""}.` });
      else if (level === "C") issues.push({ ruleId: `COND-${f.key}`, severity: "warning", field: f.key, message: `${f.label} is conditional (${f.note}). Fill it in if it applies to this battery.` });
      continue;
    }
    if (level === "-") continue; // value given but not needed for this category: ignore
    checkFormat(f, value, issues);
  }

  if (v(b, "model_id") === "" && v(b, "batch_or_serial") === "") {
    issues.push({ ruleId: "REQ-model-or-batch", severity: "error", field: "model_id", message: "Give at least one of: battery model identifier, or batch/serial number." });
  }

  const id = v(b, "unique_id");
  if (id) {
    if (!isUrlSafeId(id)) issues.push({ ruleId: "FMT-ID", severity: "warning", field: "unique_id", message: "The unique identifier contains spaces or characters other than letters, digits, dot, dash and underscore. It goes into the QR code web address, so these are safer." });
    if (sharedAddress) issues.push({ ruleId: "DUP-URL", severity: "error", field: "unique_id", message: `The identifier "${id}" gives the same web address as another identifier. Change one of them, or a QR code could open the wrong battery.` });
    if (duplicateId) issues.push({ ruleId: "DUP-ID", severity: "error", field: "unique_id", message: `The unique identifier "${id}" is used by more than one battery. Each battery needs its own.` });
  }

  const vmin = num(v(b, "voltage_min_v")), vnom = num(v(b, "voltage_nom_v")), vmax = num(v(b, "voltage_max_v"));
  if (vmin !== null && vnom !== null && vmax !== null && !(vmin <= vnom && vnom <= vmax))
    issues.push({ ruleId: "CMP-VOLT", severity: "error", field: "voltage_nom_v", message: `Voltages should satisfy minimal <= nominal <= maximum. Found ${vmin}, ${vnom}, ${vmax}.` });

  const tmin = num(v(b, "storage_temp_min_c")), tmax = num(v(b, "storage_temp_max_c"));
  if (tmin !== null && tmax !== null && tmin >= tmax)
    issues.push({ ruleId: "CMP-TEMP", severity: "error", field: "storage_temp_min_c", message: `The lowest temperature (${tmin}) must be below the highest (${tmax}).` });

  const r0 = num(v(b, "rte_initial_pct")), r50 = num(v(b, "rte_50_pct"));
  if (r0 !== null && r50 !== null && r50 > r0)
    issues.push({ ruleId: "CMP-RTE", severity: "warning", field: "rte_50_pct", message: `Efficiency at 50% of cycle life (${r50}%) is higher than the initial efficiency (${r0}%). Efficiency normally falls with use. Check the values.` });

  if (cat === "INDUSTRIAL" && vnom !== null && num(v(b, "capacity_ah")) !== null) {
    const kwh = (vnom * (num(v(b, "capacity_ah")) as number)) / 1000;
    if (kwh <= 2)
      issues.push({ ruleId: "SCOPE-IND", severity: "warning", field: "category", message: `Estimated energy is about ${kwh.toFixed(2)} kWh (nominal voltage x capacity). The passport applies to industrial batteries with a capacity above 2 kWh, so this one may be outside the scope. The estimate is rough, check the real rated energy.` });
  }

  const errors = issues.filter((i) => i.severity === "error").length;
  return { index, id: batteryLabel(b, index), category: cat, issues, errors, warnings: issues.length - errors };
}
