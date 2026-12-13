// Generates the fake sample files in public/samples. All data is invented.
import { writeFileSync } from "node:fs";
import { FIELD_KEYS } from "./keys.mjs";

const base = (o) => ({
  unique_id: "", registrant: "Acme Energy GmbH", manufacturer_name: "Acme Energy GmbH",
  manufacturer_address: "Industriestrasse 5, 70173 Stuttgart, Germany", manufacturer_web: "https://acme-energy.example",
  manufacturer_email: "compliance@acme-energy.example", category: "EV", model_id: "", batch_or_serial: "",
  manufacture_place: "Stuttgart, Baden-Wuerttemberg, Germany", manufacture_date: "2026-10", weight_kg: "412.5", capacity_ah: "150",
  chemistry: "NMC 811", hazardous_substances: "Lithium hexafluorophosphate (electrolyte)", extinguishing_agent: "Water, large quantities",
  critical_raw_materials: "Cobalt, Natural graphite, Lithium", renewable_share_pct: "12", voltage_min_v: "300", voltage_nom_v: "400",
  voltage_max_v: "450", power_original_w: "90000", power_limit_w: "110000", lifetime_cycles: "2000",
  lifetime_reference_test: "IEC 62660-1 cycle test", capacity_threshold_pct: "80", storage_temp_min_c: "-30", storage_temp_max_c: "60",
  warranty_months: "96", rte_initial_pct: "95", rte_50_pct: "93", internal_resistance_ohm: "0.045", charge_crate: "0.5", discharge_crate: "1",
  marking_art13_4: "Yes", marking_art13_5: "", declaration_url: "https://acme-energy.example/doc/doc.pdf",
  waste_info: "Return to any authorised collection point. See https://acme-energy.example/recycling", ...o,
});
const ev = (n, o = {}) => base({ unique_id: `ACME-EV-2027-${n}`, model_id: "NMC48-75", ...o });
const lmt = (n, o = {}) => base({ unique_id: `ACME-LMT-2027-${n}`, category: "LMT", model_id: "EB36-14", weight_kg: "3.2", capacity_ah: "14",
  chemistry: "NMC 622", voltage_min_v: "30", voltage_nom_v: "36", voltage_max_v: "42", power_original_w: "500", power_limit_w: "750",
  lifetime_cycles: "800", capacity_threshold_pct: "", storage_temp_min_c: "-10", storage_temp_max_c: "50", warranty_months: "24",
  rte_initial_pct: "96", rte_50_pct: "94", internal_resistance_ohm: "0.08", critical_raw_materials: "Cobalt, Natural graphite", ...o });
const ind = (n, o = {}) => base({ unique_id: `ACME-IND-2027-${n}`, category: "INDUSTRIAL", model_id: "BESS-5K", weight_kg: "58", capacity_ah: "100",
  chemistry: "LFP", voltage_min_v: "44", voltage_nom_v: "51.2", voltage_max_v: "58", power_original_w: "5000", power_limit_w: "6000",
  lifetime_cycles: "6000", capacity_threshold_pct: "", storage_temp_min_c: "-20", storage_temp_max_c: "55", warranty_months: "120",
  rte_initial_pct: "96", rte_50_pct: "95", internal_resistance_ohm: "0.02", critical_raw_materials: "Natural graphite", ...o });

const clean = [
  ev("000101"), ev("000102", { batch_or_serial: "B2027-0042", model_id: "" }), ev("000103", { manufacture_date: "2026-11" }),
  lmt("000201"), lmt("000202", { manufacture_date: "2026-11" }),
  ind("000301"), ind("000302", { manufacture_date: "2026-11" }), ind("000303", { lifetime_cycles: "", lifetime_reference_test: "" }),
];

const broken = [
  ev("000101"),
  ev("000102", { manufacture_date: "10/2026", category: "electric vehicle", marking_art13_4: "yes", manufacturer_web: "acme-energy.example" }),
  ev("000103", { voltage_min_v: "420", voltage_nom_v: "400", voltage_max_v: "450" }),
  ev("000104", { hazardous_substances: "", declaration_url: "" }),
  ev("000104", { model_id: "NMC48-90" }),
  ind("000301", { capacity_ah: "30", voltage_nom_v: "51.2" }),
  lmt("000201", { renewable_share_pct: "105", weight_kg: "-3.2" }),
  lmt("000202", { model_id: "", batch_or_serial: "" }),
  lmt("000203", { rte_initial_pct: "95%", power_original_w: "500 W" }),
  ind("000302", { rte_initial_pct: "93", rte_50_pct: "96" }),
  lmt("000204 B", { manufacture_date: "2027-13" }),
  ind("000303", { lifetime_cycles: "", lifetime_reference_test: "" }),
];

const cell = (s) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const csv = (rows) => [FIELD_KEYS.join(","), ...rows.map((r) => FIELD_KEYS.map((k) => cell(r[k] ?? "")).join(","))].join("\n") + "\n";
writeFileSync("public/samples/clean.csv", csv(clean));
writeFileSync("public/samples/broken.csv", csv(broken));
console.log("wrote samples:", clean.length, "clean,", broken.length, "with problems");
