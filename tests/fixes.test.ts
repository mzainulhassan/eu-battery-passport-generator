import { expect, it } from "vitest";
import { parseCsvText, rowsFromGrid } from "../src/parsers/parseFile";
import { num } from "../src/validate/helpers";
import { validateAll } from "../src/validate/validate";

it("does not turn a decimal comma into a bigger number", () => {
  expect(num("1,234.5")).toBe(1234.5);
  expect(num("412.5")).toBe(412.5);
  for (const bad of ["412,5", "0,045", "1.234,56"]) expect(num(bad)).toBeNull();
});

it("blocks identifiers that would share a web address", () => {
  const dup = (ids: string[]) => validateAll(ids.map((unique_id) => ({ unique_id }))).map((r) => r.issues.some((i) => i.ruleId === "DUP-URL"));
  expect(dup(["A B", "A_B", "C"])).toEqual([true, true, false]);
  expect(dup(["abc", "ABC"])).toEqual([true, true]);
  expect(dup(["x", "x"])).toEqual([false, false]); // already reported as DUP-ID
});

it("keeps same-named columns and refuses shifted CSV rows", () => {
  expect(rowsFromGrid([["x", "x"], [1, 2]]).rows).toEqual([{ x: "1", "x (2)": "2" }]);
  expect(() => parseCsvText("a,b\n1,1,234.00\n")).toThrow(/row 2/);
});
