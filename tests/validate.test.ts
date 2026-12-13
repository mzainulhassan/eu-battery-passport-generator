import { readFileSync } from "node:fs";
import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { applyMapping, autoMap } from "../src/parsers/autoMap";
import { FIELDS, normalizeCategory } from "../src/rules/fields";
import { CATALOG } from "../src/validate/catalog";
import { allFixes, applyFixes, suggestFix } from "../src/validate/suggest";
import { validateAll } from "../src/validate/validate";

function sample(name: string) {
  const text = readFileSync(`public/samples/${name}`, "utf8");
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: "greedy" });
  return applyMapping(parsed.data, autoMap(parsed.meta.fields ?? []));
}
const ids = (rs: ReturnType<typeof validateAll>[number]) => rs.issues.map((i) => i.ruleId);

describe("field list", () => {
  it("has unique keys that match the sample generator", () => {
    const keys = FIELDS.map((f) => f.key);
    expect(new Set(keys).size).toBe(keys.length);
    const gen = readFileSync("scripts/keys.mjs", "utf8");
    expect([...gen.matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1])).toEqual(keys);
  });
  it("only EV batteries need the capacity threshold", () => {
    const f = FIELDS.find((x) => x.key === "capacity_threshold_pct")!;
    expect(f.req).toEqual({ EV: "M", LMT: "-", INDUSTRIAL: "-" });
  });
});

describe("clean sample", () => {
  const res = validateAll(sample("clean.csv"));
  it("has no errors", () => expect(res.map((r) => r.errors)).toEqual(res.map(() => 0)));
  it("flags only the conditional cycle fields on the last industrial battery", () => {
    const last = res[res.length - 1];
    expect(ids(last).sort()).toEqual(["COND-lifetime_cycles", "COND-lifetime_reference_test"]);
    expect(res.slice(0, -1).every((r) => r.issues.length === 0)).toBe(true);
  });
});

describe("broken sample", () => {
  const rows = sample("broken.csv");
  const res = validateAll(rows);
  const by = (id: string) => res.find((r) => r.id === id)!;
  it("flags unformatted values as errors", () => {
    expect(ids(by("ACME-EV-2027-000102"))).toEqual(expect.arrayContaining(["FMT-DATE", "FMT-URL"]));
    // "electric vehicle" and "yes" are understood, so they are not errors, but tidy-ups are offered.
    const keys = allFixes(rows).filter((f) => rows[f.index].unique_id === "ACME-EV-2027-000102").map((f) => f.key);
    expect(keys).toEqual(expect.arrayContaining(["manufacture_date", "category", "marking_art13_4", "manufacturer_web"]));
  });
  it("flags voltage order", () => expect(ids(by("ACME-EV-2027-000103"))).toContain("CMP-VOLT"));
  it("flags missing mandatory fields", () => expect(ids(by("ACME-EV-2027-000104"))).toEqual(expect.arrayContaining(["REQ-declaration_url"])));
  it("flags duplicate identifiers on both rows", () => {
    expect(res.filter((r) => ids(r).includes("DUP-ID")).length).toBe(2);
  });
  it("warns on an industrial battery that looks like 2 kWh or less", () => {
    const r = by("ACME-IND-2027-000301");
    expect(ids(r)).toContain("SCOPE-IND");
    expect(r.errors).toBe(0);
  });
  it("flags percent range and negative weight", () => {
    expect(ids(by("ACME-LMT-2027-000201"))).toEqual(expect.arrayContaining(["RNG-PCT", "RNG-POS"]));
  });
  it("needs a model or a batch number", () => expect(ids(by("ACME-LMT-2027-000202"))).toContain("REQ-model-or-batch"));
  it("warns when efficiency rises with use", () => expect(ids(by("ACME-IND-2027-000302"))).toContain("CMP-RTE"));
  it("warns about identifier characters and rejects month 13", () => {
    const r = by("ACME-LMT-2027-000204 B");
    expect(ids(r)).toEqual(expect.arrayContaining(["FMT-ID", "FMT-DATE"]));
  });
  it("does not require the EV-only field for other categories", () => {
    expect(ids(by("ACME-LMT-2027-000201"))).not.toContain("REQ-capacity_threshold_pct");
    const ev = { ...rows[0], capacity_threshold_pct: "" };
    expect(ids(validateAll([ev])[0])).toContain("REQ-capacity_threshold_pct");
  });
  it("every emitted rule is in the catalog with the same severity", () => {
    const seen = new Map<string, string>();
    for (const r of res) for (const i of r.issues) seen.set(i.ruleId, i.severity);
    for (const [id, sev] of seen) {
      const c = CATALOG.find((x) => x.id === id);
      expect(c, `missing ${id}`).toBeDefined();
      expect(c!.severity).toBe(sev);
    }
  });
});

describe("unknown category", () => {
  it("asks for the category and only requires fields mandatory for all", () => {
    const b = { ...sample("clean.csv")[0], category: "" };
    const r = validateAll([b])[0];
    expect(ids(r)).toEqual(["REQ-category"]);
  });
});

describe("fixes", () => {
  it("suggests safe formatting fixes", () => {
    expect(suggestFix("manufacture_date", "03/2027")).toBe("2027-03");
    expect(suggestFix("manufacture_date", "March 2027")).toBe("2027-03");
    expect(suggestFix("manufacture_date", "2027-3")).toBe("2027-03");
    expect(suggestFix("manufacture_date", "2027-03")).toBeNull();
    expect(suggestFix("category", "electric vehicle")).toBe("EV");
    expect(suggestFix("marking_art13_4", "yes")).toBe("Yes");
    expect(suggestFix("manufacturer_web", "acme.example")).toBe("https://acme.example");
    expect(suggestFix("rte_initial_pct", "95%")).toBe("95");
    expect(suggestFix("power_original_w", "500 W")).toBe("500");
    expect(suggestFix("weight_kg", "412,5")).toBeNull();
  });
  it("applying all fixes removes the formatting errors in the broken sample", () => {
    const rows = sample("broken.csv");
    const fixed = applyFixes(rows, allFixes(rows));
    const row = validateAll(fixed).find((r) => r.id === "ACME-EV-2027-000102")!;
    expect(row.errors).toBe(0);
    expect(allFixes(fixed)).toEqual([]);
  });
});

describe("column matching", () => {
  it("matches key, label and alias headers", () => {
    const m = autoMap(["Unique identifier", "Battery category", "Weight", "model", "Nominal voltage"]);
    expect(m.unique_id).toBe("Unique identifier");
    expect(m.category).toBe("Battery category");
    expect(m.weight_kg).toBe("Weight");
    expect(m.model_id).toBe("model");
    expect(m.voltage_nom_v).toBe("Nominal voltage");
  });
  it("normalises category words", () => {
    expect(normalizeCategory("Light means of transport")).toBe("LMT");
    expect(normalizeCategory("bess")).toBe("INDUSTRIAL");
    expect(normalizeCategory("tractor")).toBeNull();
  });
});
