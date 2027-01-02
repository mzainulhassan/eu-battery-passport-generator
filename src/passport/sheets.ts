import { FIELD_BY_KEY } from "../rules/fields";
import type { Battery, BatteryResult } from "../validate/types";
import { toCsv } from "./csv";

/** A printable A4 sheet of QR labels, 3 across. Print at 100% scale. */
export function labelsHtml(labels: { id: string; qr: string }[], esc: (s: string) => string): string {
  const cells = labels.map((l) => `<div class="label">${l.qr}<div>${esc(l.id)}</div></div>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>QR labels</title><style>@page{size:A4;margin:10mm}body{margin:0;font-family:system-ui,sans-serif}.sheet{display:grid;grid-template-columns:repeat(3,60mm);gap:3mm}.label{break-inside:avoid;text-align:center;font-size:8pt;border:0.2mm dashed #999;padding:2mm;word-break:break-all}.label svg{width:35mm;height:35mm}</style></head><body><div class="sheet">${cells}</div></body></html>`;
}

/** The missing fields, grouped by model, as a sheet a supplier can fill in. */
export function supplierRequestCsv(batteries: Battery[], results: BatteryResult[]): string {
  const rows = new Map<string, { model: string; key: string; ids: string[] }>();
  for (const r of results) {
    const model = (batteries[r.index].model_id ?? "").trim() || "(no model)";
    for (const issue of r.issues) {
      if (!issue.field || !/^(REQ|COND)-/.test(issue.ruleId)) continue;
      const k = `${model}\u241F${issue.field}`;
      const entry = rows.get(k) ?? { model, key: issue.field, ids: [] };
      entry.ids.push(r.id);
      rows.set(k, entry);
    }
  }
  return toCsv(
    ["model", "field", "what is needed", "example", "batteries", "value (please fill in)"],
    [...rows.values()].map((e) => {
      const f = FIELD_BY_KEY[e.key];
      return [e.model, f?.label ?? e.key, f?.note ?? "", f?.example ?? "", e.ids.join("; "), ""];
    }),
  );
}
