/**
 * The public battery-model data points that must be in the passport from 18 February 2027, as listed in the
 * Commission guidance "Digital Batteries Passport: data points by category" (version 4, 19 Nov 2026).
 * `no` is the data point number in that guidance and `ref` is the regulation reference it gives.
 * Data points the guidance marks "not required" or "phased in later" at 18 Feb 2027 (for example carbon footprint,
 * recycled content shares, responsible sourcing) are deliberately not included. See NOT_YET_REQUIRED.
 */
export type Category = "EV" | "LMT" | "INDUSTRIAL";
export const CATEGORIES: Category[] = ["EV", "LMT", "INDUSTRIAL"];
export const CATEGORY_LABEL: Record<Category, string> = {
  EV: "Electric vehicle battery",
  LMT: "Light means of transport (LMT) battery",
  INDUSTRIAL: "Industrial battery above 2 kWh",
};

/** M = mandatory, C = conditional (only where it applies), O = optional, "-" = not required for this category. */
export type Req = "M" | "C" | "O" | "-";

export type Kind =
  | "text"
  | "longtext"
  | "number"
  | "percent"
  | "integer"
  | "yearMonth"
  | "url"
  | "email"
  | "category"
  | "yesno";

export interface FieldDef {
  key: string;
  label: string;
  /** Data point number(s) in the Commission guidance. */
  no: string;
  /** Regulation reference as given in the guidance. */
  ref: string;
  kind: Kind;
  unit?: string;
  group: "Identity" | "Battery" | "Performance" | "Marking and documents";
  req: Record<Category, Req>;
  /** Plain-language note shown next to the field. */
  note: string;
  example: string;
  /** Extra header names accepted by the column matcher (compared after removing punctuation and case). */
  aliases: string[];
}

const all = (r: Req): Record<Category, Req> => ({ EV: r, LMT: r, INDUSTRIAL: r });

export const FIELDS: FieldDef[] = [
  { key: "unique_id", label: "Unique identifier", no: "1", ref: "Art 3(1)(66); Art 77(3)", kind: "text", group: "Identity", req: all("M"),
    note: "Attributed by the economic operator placing the battery on the market. It is what the QR code points to. Keep to letters, digits and - . _ so it works in a web address.",
    example: "ACME-NMC48-2027-000123", aliases: ["uniqueidentifier", "id", "batteryid", "uid", "passportid"] },
  { key: "registrant", label: "Responsible operator (registrant)", no: "2", ref: "Art 77(4)", kind: "text", group: "Identity", req: all("M"),
    note: "Identity of the person responsible for the passport (the economic operator).", example: "Acme Energy GmbH",
    aliases: ["responsibleperson", "responsibleoperator", "economicoperator", "registrantidentity"] },
  { key: "manufacturer_name", label: "Manufacturer name, trade name or trademark", no: "3", ref: "Art 3(1)(33); Annex VI A(1)", kind: "text", group: "Identity", req: all("M"),
    note: "At least one of name, trade name or trademark.", example: "Acme Energy GmbH", aliases: ["manufacturer", "tradename", "brand", "trademark"] },
  { key: "manufacturer_address", label: "Manufacturer postal address", no: "4", ref: "Annex VI A(1)", kind: "longtext", group: "Identity", req: all("M"),
    note: "A single contact postal address.", example: "Industriestrasse 5, 70173 Stuttgart, Germany", aliases: ["address", "postaladdress", "manufacturerpostaladdress"] },
  { key: "manufacturer_web", label: "Manufacturer website", no: "5", ref: "Annex VI A(1)", kind: "url", group: "Identity", req: all("O"),
    note: "Optional in the guidance.", example: "https://acme-energy.example", aliases: ["website", "web", "manufacturerurl"] },
  { key: "manufacturer_email", label: "Manufacturer email", no: "5", ref: "Annex VI A(1)", kind: "email", group: "Identity", req: all("O"),
    note: "Optional in the guidance.", example: "compliance@acme-energy.example", aliases: ["email", "contactemail"] },
  { key: "category", label: "Battery category", no: "6", ref: "Art 3(1)(11),(13),(14); Annex VI A(2)", kind: "category", group: "Battery", req: all("M"),
    note: "EV, LMT or INDUSTRIAL. The tool uses these three words to decide which fields apply. The official code list is not used here.",
    example: "EV", aliases: ["batterycategory", "type", "batterytype"] },
  { key: "model_id", label: "Battery model identifier", no: "7", ref: "Annex VI A(2)", kind: "text", group: "Battery", req: all("C"),
    note: "At least one of model identifier or batch/serial number is required.", example: "NMC48-75", aliases: ["model", "modelid", "modelidentifier", "modelname"] },
  { key: "batch_or_serial", label: "Batch, serial or product number", no: "7", ref: "Annex VI A(2)", kind: "text", group: "Battery", req: all("C"),
    note: "At least one of model identifier or batch/serial number is required.", example: "B2027-0042", aliases: ["batch", "serial", "serialnumber", "batchnumber", "productnumber"] },
  { key: "manufacture_place", label: "Place of manufacture", no: "8", ref: "Annex VI A(3)", kind: "text", group: "Battery", req: all("M"),
    note: "Locality, region and country.", example: "Stuttgart, Baden-Wuerttemberg, Germany", aliases: ["placeofmanufacture", "manufacturingplace", "origin"] },
  { key: "manufacture_date", label: "Date of manufacture", no: "9", ref: "Annex VI A(4)", kind: "yearMonth", group: "Battery", req: all("M"),
    note: "Month and year, written YYYY-MM.", example: "2027-03", aliases: ["dateofmanufacture", "manufacturingdate", "manufactured", "productiondate"] },
  { key: "weight_kg", label: "Weight", no: "10", ref: "Annex VI A(5)", kind: "number", unit: "kg", group: "Battery", req: all("M"),
    note: "In kilograms.", example: "412.5", aliases: ["weight", "weightkg", "mass"] },
  { key: "capacity_ah", label: "Capacity", no: "11", ref: "Annex VI A(6)", kind: "number", unit: "Ah", group: "Battery", req: all("M"),
    note: "In ampere-hours.", example: "150", aliases: ["capacity", "capacityah", "ratedcapacity"] },
  { key: "chemistry", label: "Battery chemistry", no: "12", ref: "Annex VI A(7)", kind: "text", group: "Battery", req: all("M"),
    note: "The guidance uses a code list plus free text for other chemistries. This tool takes plain text.", example: "NMC 811", aliases: ["batterychemistry", "cellchemistry"] },
  { key: "hazardous_substances", label: "Hazardous substances (other than mercury, cadmium, lead)", no: "13", ref: "Art 3(1)(52); Annex VI A(8)", kind: "longtext", group: "Battery", req: all("M"),
    note: "Free text. Write 'none' if there are none, do not leave it empty.", example: "Lithium hexafluorophosphate (electrolyte)", aliases: ["hazardous", "hazardoussubstances", "substances"] },
  { key: "extinguishing_agent", label: "Usable extinguishing agent", no: "14", ref: "Annex VI A(9)", kind: "text", group: "Battery", req: all("M"),
    note: "Free text.", example: "Water, large quantities", aliases: ["extinguishing", "extinguishingagent", "fireagent"] },
  { key: "critical_raw_materials", label: "Critical raw materials above 0.1% w/w", no: "15", ref: "Annex X(1); Annex VI A(10)", kind: "longtext", group: "Battery", req: all("M"),
    note: "List them, or write 'none'. The guidance uses a code list.", example: "Cobalt, Natural graphite, Lithium", aliases: ["criticalrawmaterials", "crm", "rawmaterials"] },
  { key: "renewable_share_pct", label: "Share of renewable content", no: "24", ref: "Annex XIII 1(f)", kind: "percent", unit: "%", group: "Battery", req: all("M"),
    note: "Percentage, 0 to 100.", example: "12", aliases: ["renewablecontent", "renewableshare", "renewable"] },

  { key: "voltage_min_v", label: "Minimal voltage", no: "26", ref: "Annex XIII 1(h)", kind: "number", unit: "V", group: "Performance", req: all("M"),
    note: "Volts. The temperature range is optional and not captured here.", example: "300", aliases: ["minvoltage", "minimalvoltage", "voltagemin"] },
  { key: "voltage_nom_v", label: "Nominal voltage", no: "27", ref: "Annex XIII 1(h)", kind: "number", unit: "V", group: "Performance", req: all("M"),
    note: "Volts.", example: "400", aliases: ["nominalvoltage", "voltage", "voltagenominal"] },
  { key: "voltage_max_v", label: "Maximum voltage", no: "28", ref: "Annex XIII 1(h)", kind: "number", unit: "V", group: "Performance", req: all("M"),
    note: "Volts.", example: "450", aliases: ["maxvoltage", "maximumvoltage", "voltagemax"] },
  { key: "power_original_w", label: "Original power capability", no: "29", ref: "Annex IV(3); Annex XIII 1(i)", kind: "number", unit: "W", group: "Performance", req: all("M"),
    note: "Watts.", example: "90000", aliases: ["originalpower", "power", "powercapability", "originalpowercapability"] },
  { key: "power_limit_w", label: "Power limit", no: "30", ref: "Annex IV(3); Annex XIII 1(i)", kind: "number", unit: "W", group: "Performance", req: all("M"),
    note: "Watts.", example: "110000", aliases: ["powerlimit", "powerlimits"] },
  { key: "lifetime_cycles", label: "Expected lifetime in cycles", no: "31", ref: "Art 3(1)(59); Annex XIII 1(j)", kind: "integer", unit: "cycles", group: "Performance",
    req: { EV: "M", LMT: "M", INDUSTRIAL: "C" }, note: "Industrial: required where cycles apply.", example: "2000", aliases: ["lifetimecycles", "cyclelife", "expectedcycles", "cycles"] },
  { key: "lifetime_reference_test", label: "Reference test for cycle lifetime", no: "32", ref: "Art 3(1)(59); Annex XIII 1(j)", kind: "text", group: "Performance",
    req: { EV: "M", LMT: "M", INDUSTRIAL: "C" }, note: "Name the test used. Industrial: required where cycles apply.", example: "IEC 62660-1 cycle test", aliases: ["referencetest", "lifetimetest", "cycletest"] },
  { key: "capacity_threshold_pct", label: "Capacity threshold for exhaustion", no: "33", ref: "Annex XIII 1(k)", kind: "percent", unit: "%", group: "Performance",
    req: { EV: "M", LMT: "-", INDUSTRIAL: "-" }, note: "Electric vehicle batteries only.", example: "80", aliases: ["capacitythreshold", "exhaustionthreshold"] },
  { key: "storage_temp_min_c", label: "Temperature range when not in use, minimum", no: "34", ref: "Annex XIII 1(l)", kind: "number", unit: "°C", group: "Performance", req: all("M"),
    note: "Lowest temperature the battery can withstand when not in use.", example: "-30", aliases: ["storagetempmin", "mintemperature", "tempmin"] },
  { key: "storage_temp_max_c", label: "Temperature range when not in use, maximum", no: "34", ref: "Annex XIII 1(l)", kind: "number", unit: "°C", group: "Performance", req: all("M"),
    note: "Highest temperature the battery can withstand when not in use.", example: "60", aliases: ["storagetempmax", "maxtemperature", "tempmax"] },
  { key: "warranty_months", label: "Commercial warranty period for calendar life", no: "35", ref: "Annex XIII 1(m)", kind: "integer", unit: "months", group: "Performance", req: all("O"),
    note: "Only if you give a commercial warranty.", example: "96", aliases: ["warranty", "warrantymonths"] },
  { key: "rte_initial_pct", label: "Initial round-trip energy efficiency", no: "36", ref: "Annex XIII 1(n)", kind: "percent", unit: "%", group: "Performance",
    req: { EV: "M", LMT: "M", INDUSTRIAL: "C" }, note: "Industrial: required for some industrial batteries.", example: "95", aliases: ["initialefficiency", "roundtripefficiency", "rteinitial"] },
  { key: "rte_50_pct", label: "Round-trip energy efficiency at 50% of cycle life", no: "37", ref: "Annex II 2(e); Annex XIII 1(n)", kind: "percent", unit: "%", group: "Performance",
    req: { EV: "M", LMT: "M", INDUSTRIAL: "C" }, note: "Industrial: required for some industrial batteries.", example: "93", aliases: ["efficiencyat50", "rte50", "efficiency50"] },
  { key: "internal_resistance_ohm", label: "Internal cell or pack resistance", no: "38", ref: "Annex XIII 1(o)", kind: "number", unit: "Ω", group: "Performance", req: all("M"),
    note: "Ohms.", example: "0.045", aliases: ["internalresistance", "resistance", "packresistance"] },
  { key: "charge_crate", label: "Charge C-rate of the cycle-life test", no: "39", ref: "Annex XIII 1(p)", kind: "number", group: "Performance",
    req: { EV: "M", LMT: "M", INDUSTRIAL: "C" }, note: "Industrial: required for some industrial batteries.", example: "0.5", aliases: ["chargecrate", "crate", "chargerate"] },
  { key: "discharge_crate", label: "Discharge C-rate of the cycle-life test", no: "40", ref: "Annex XIII 1(p)", kind: "number", group: "Performance", req: all("O"),
    note: "Optional in the guidance.", example: "1", aliases: ["dischargecrate", "dischargerate"] },

  { key: "marking_art13_4", label: "Marking requirements, Article 13(4)", no: "41", ref: "Annex XIII 1(q)", kind: "yesno", group: "Marking and documents", req: all("M"),
    note: "Yes or No: does the battery carry the markings required by Article 13(4)?", example: "Yes", aliases: ["marking", "marking134", "markingart134"] },
  { key: "marking_art13_5", label: "Marking requirements, Article 13(5) (Cd or Pb symbol)", no: "42", ref: "Annex XIII 1(q)", kind: "text", group: "Marking and documents", req: all("O"),
    note: "Only if the battery contains cadmium or lead above the thresholds.", example: "Pb", aliases: ["marking135", "markingart135", "cdpbsymbol"] },
  { key: "declaration_url", label: "EU declaration of conformity (link)", no: "43", ref: "Annex XIII 1(r); Art 18", kind: "url", group: "Marking and documents", req: all("M"),
    note: "A web link to the EU declaration of conformity.", example: "https://acme-energy.example/doc/NMC48-75-doc.pdf", aliases: ["declarationofconformity", "doc", "eudoc", "conformityurl"] },
  { key: "waste_info", label: "Waste prevention and management information", no: "44", ref: "Annex XIII 1(s); Art 74(1)(a)-(f)", kind: "longtext", group: "Marking and documents", req: all("M"),
    note: "Information about preventing and managing waste batteries (Article 74(1)(a) to (f)). Free text or a link.", example: "Return to any authorised collection point. See https://acme-energy.example/recycling", aliases: ["wasteinformation", "wastemanagement", "endoflife"] },
];

export const FIELD_BY_KEY: Record<string, FieldDef> = Object.fromEntries(FIELDS.map((f) => [f.key, f]));

/** Public data points the guidance lists but marks as not required, or phased in later, for 18 February 2027. */
export const NOT_YET_REQUIRED: { no: string; label: string; why: string }[] = [
  { no: "16", label: "Material composition (repeats data points 10 to 15)", why: "Not required separately; covered by the fields above" },
  { no: "17-18", label: "Carbon footprint declaration and label", why: "Not required until the Commission implementing act is adopted" },
  { no: "19", label: "Responsible sourcing information (Article 52(3) report)", why: "Phased in later; the guidance says from 18 August 2028" },
  { no: "20-23", label: "Recycled content shares (cobalt, lithium, nickel, lead)", why: "Phased in under Article 8" },
  { no: "25", label: "Rated capacity (Annex XIII 1(g))", why: "Repeats data point 11" },
  { no: "45", label: "Instructions for use", why: "On hold pending the Omnibus proposal, per the guidance" },
];

export function isCategory(v: string): v is Category {
  return v === "EV" || v === "LMT" || v === "INDUSTRIAL";
}

/** Maps friendly category words to the three codes. Returns null if not recognised. */
export function normalizeCategory(raw: string): Category | null {
  const s = raw.trim().toLowerCase().replace(/[^a-z]/g, "");
  if (["ev", "electricvehicle", "electricvehiclebattery", "evbattery"].includes(s)) return "EV";
  if (["lmt", "lightmeansoftransport", "lmtbattery", "ebike", "escooter"].includes(s)) return "LMT";
  if (["industrial", "industrialbattery", "ind", "stationary", "bess", "ess"].includes(s)) return "INDUSTRIAL";
  return null;
}

export function reqFor(f: FieldDef, cat: Category | null): Req {
  if (!cat) return f.req.EV; // category unknown: show the strictest common view, validation reports the category itself
  return f.req[cat];
}
