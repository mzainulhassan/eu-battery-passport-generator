import Papa from "papaparse";

/** A battery published by an earlier export, as listed in its registry.csv. */
export interface Published {
  id: string;
  slug: string;
  url: string;
  category: string;
  model_id: string;
  batch_or_serial: string;
  manufacturer: string;
}

/** Reads the registry.csv of an earlier export. */
export function parseRegistry(text: string): Published[] {
  const { data, meta } = Papa.parse<Record<string, string>>(text.replace(/^\uFEFF/, ""), { header: true, skipEmptyLines: "greedy" });
  if (!meta.fields?.includes("unique_id") || !meta.fields.includes("passport_url")) throw new Error("This is not a registry.csv from this tool.");
  // The formula guard added an apostrophe in front of = + - @ when the file was written.
  const cell = (v: string | undefined) => (v ?? "").replace(/^'(?=[=+\-@])/, "");
  return data.map((r) => {
    const url = cell(r.passport_url);
    const slug = /\/p\/([A-Za-z0-9._-]+)\/$/.exec(url)?.[1];
    if (!slug) throw new Error(`The registry has an address this tool did not make: ${url}`);
    return { id: cell(r.unique_id), slug, url, category: cell(r.category), model_id: cell(r.model_id), batch_or_serial: cell(r.batch_or_serial), manufacturer: cell(r.manufacturer) };
  });
}
