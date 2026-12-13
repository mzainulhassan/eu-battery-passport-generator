import { readFileSync } from "node:fs";
import { unzipSync, strFromU8 } from "fflate";
import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { applyMapping, autoMap } from "../src/parsers/autoMap";
import { baseUrlProblem, buildZip, escapeHtml, isPlaceholderBase, passportHtml, passportJson, planPassports, qrSvg, slugOf } from "../src/passport/build";
import { csvCell, toCsv } from "../src/passport/csv";

const parsed = Papa.parse<Record<string, string>>(readFileSync("public/samples/clean.csv", "utf8"), { header: true, skipEmptyLines: "greedy" });
const clean = applyMapping(parsed.data, autoMap(parsed.meta.fields ?? []));
const NOW = new Date("2026-12-13T10:00:00Z");

describe("addresses", () => {
  it("accepts https only and flags placeholders", () => {
    expect(baseUrlProblem("https://passports.acme-energy.com/")).toBeNull();
    expect(baseUrlProblem("http://passports.acme-energy.com")).not.toBeNull();
    expect(baseUrlProblem("not a url")).not.toBeNull();
    expect(isPlaceholderBase("https://passports.example.com")).toBe(true);
    expect(isPlaceholderBase("https://passports.acme-energy.com")).toBe(false);
  });
  it("makes safe unique slugs", () => {
    expect(slugOf("A B/../c")).toBe("A_B_.._c");
    const planned = planPassports([{ unique_id: "A B" }, { unique_id: "A_B" }, { unique_id: "a_b" }], "https://x.test/");
    expect(planned.map((p) => p.slug)).toEqual(["A_B", "A_B-2", "a_b-3"]);
    expect(planned[0].url).toBe("https://x.test/p/A_B/");
  });
});

describe("passport content", () => {
  const p = planPassports([clean[0]], "https://passports.acme-energy.com")[0];
  it("json has typed values, references and the not-included list", () => {
    const j = passportJson(p, NOW) as any;
    expect(j.uniqueIdentifier).toBe("ACME-EV-2027-000101");
    expect(j.passportUrl).toBe("https://passports.acme-energy.com/p/ACME-EV-2027-000101/");
    expect(j.publicModelInformation.Battery.weight_kg.value).toBe(412.5);
    expect(j.publicModelInformation.Battery.weight_kg.unit).toBe("kg");
    expect(j.publicModelInformation["Marking and documents"].marking_art13_4.value).toBe(true);
    expect(j.publicModelInformation.Performance.capacity_threshold_pct.value).toBe(80);
    expect(j.notIncluded.publicDataPointsNotYetRequired.length).toBeGreaterThan(3);
    expect(j.notice).toMatch(/not legal advice/i);
  });
  it("leaves out fields that do not apply to the category", () => {
    const lmt = planPassports([clean[3]], "https://a.test")[0];
    const j = passportJson({ ...lmt, battery: { ...lmt.battery, capacity_threshold_pct: "80" } }, NOW) as any;
    expect(j.publicModelInformation.Performance.capacity_threshold_pct).toBeUndefined();
  });
  it("html escapes values and has no script", async () => {
    const evil = { ...clean[0], unique_id: "X", manufacturer_name: `<script>alert(1)</script>"&`, waste_info: "javascript:alert(1)" };
    const pl = planPassports([evil], "https://a.test")[0];
    const html = passportHtml(pl, await qrSvg(pl.url), NOW);
    expect(html).not.toContain("<script");
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;&quot;&amp;");
    expect(html).not.toMatch(/href="javascript:/);
    expect(html).toContain("<svg");
    expect(escapeHtml(`'`)).toBe("&#39;");
  });
  it("links are only made for http and https", () => {
    const pl = planPassports([{ ...clean[0], declaration_url: "https://a.test/doc.pdf" }], "https://a.test")[0];
    expect(passportHtml(pl, "<svg/>", NOW)).toContain('href="https://a.test/doc.pdf"');
  });
});

describe("zip", () => {
  it("contains a page, json and QR per battery plus registry and README", async () => {
    const out = await buildZip(clean.slice(0, 3), "https://passports.acme-energy.com", NOW);
    const files = unzipSync(out.zip);
    const names = Object.keys(files).sort();
    expect(names).toContain("index.html");
    expect(names).toContain("registry.csv");
    expect(names).toContain("README.txt");
    for (const c of clean.slice(0, 3)) {
      for (const f of ["index.html", "passport.json", "qr.svg"]) expect(names).toContain(`p/${c.unique_id}/${f}`);
    }
    const registry = strFromU8(files["registry.csv"]);
    expect(registry).toContain("https://passports.acme-energy.com/p/ACME-EV-2027-000101/");
    expect(JSON.parse(strFromU8(files["p/ACME-EV-2027-000101/passport.json"])).format).toBe("eu-battery-passport-generator/v0");
    expect(strFromU8(files["p/ACME-EV-2027-000101/qr.svg"]).startsWith("<svg")).toBe(true);
  });
});

describe("csv", () => {
  it("guards formula cells and quotes properly", () => {
    expect(csvCell("=1+1")).toBe("'=1+1");
    expect(csvCell("a,b")).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(toCsv(["a"], [["+x"]])).toBe("a\r\n'+x\r\n");
  });
});
