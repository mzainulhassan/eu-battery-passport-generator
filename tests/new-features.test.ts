import { readFileSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { applyMapping, autoMap } from "../src/parsers/autoMap";
import { buildZip, passportHtml, planPassports } from "../src/passport/build";
import { FIELD_NAMES } from "../src/passport/i18n";
import { parseRegistry } from "../src/passport/registry";
import { serialCopies } from "../src/passport/serials";
import { supplierRequestCsv } from "../src/passport/sheets";
import { FIELDS } from "../src/rules/fields";
import { validateAll } from "../src/validate/validate";

const parsed = Papa.parse<Record<string, string>>(readFileSync("public/samples/clean.csv", "utf8"), { header: true, skipEmptyLines: "greedy" });
const clean = applyMapping(parsed.data, autoMap(parsed.meta.fields ?? []));
const BASE = "https://passports.acme-energy.com";

describe("re-export", () => {
  it("keeps earlier batteries listed and never reuses their address", async () => {
    const first = await buildZip([{ ...clean[0], unique_id: "A B" }], BASE);
    const published = parseRegistry(strFromU8(unzipSync(first.zip)["registry.csv"]));
    const second = await buildZip([{ ...clean[1], unique_id: "A_B" }], BASE, new Date(), { published });
    const files = unzipSync(second.zip);
    expect(second.planned[0].slug).toBe("A_B-2");
    expect(parseRegistry(strFromU8(files["registry.csv"])).map((p) => p.id)).toEqual(["A B", "A_B"]);
    expect(strFromU8(files["index.html"])).toContain("p/A_B/");
    expect(planPassports([{ unique_id: "A B" }], BASE, published)[0].slug).toBe("A_B");
    expect(() => parseRegistry("a,b\n1,2\n")).toThrow(/registry/);
  });
  it("includes a label sheet", async () => {
    const out = await buildZip(clean.slice(0, 2), BASE);
    expect(strFromU8(unzipSync(out.zip)["labels.html"]).match(/class="label"/g)).toHaveLength(2);
  });
});

it("translates every field shown on a page", () => {
  expect(FIELDS.filter((f) => f.key !== "unique_id" && !FIELD_NAMES[f.key]).map((f) => f.key)).toEqual([]);
  const html = passportHtml(planPassports([clean[0]], BASE)[0], "<svg/>", new Date(), "de");
  expect(html).toContain('lang="de"');
  expect(html).toContain("Gewicht");
  expect(html).toContain("<td>Ja</td>");
});

it("asks the supplier once per model and field", () => {
  const two = [0, 1].map((i) => ({ ...clean[0], unique_id: `x${i}`, weight_kg: "" }));
  const lines = supplierRequestCsv(two, validateAll(two)).trim().split("\r\n");
  expect(lines).toHaveLength(2);
  expect(lines[1]).toContain("x0; x1");
});

it("makes one battery per new serial number", () => {
  const made = serialCopies(clean[0], "001\n002, 001", "M-", [{ unique_id: "M-002" }]);
  expect(made.map((b) => [b.unique_id, b.batch_or_serial])).toEqual([["M-001", "001"]]);
});
