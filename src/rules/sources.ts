/** The documents the checks are based on, and the standing disclaimer. */
export const SOURCES = {
  regulation: {
    id: "regulation",
    label: "Regulation (EU) 2023/1542 (Batteries Regulation), Article 77, Annex VI Part A and Annex XIII",
    url: "https://eur-lex.europa.eu/eli/reg/2023/1542/oj/eng",
  },
  guidance: {
    id: "guidance",
    label:
      "European Commission, Digital Batteries Passport: data points by category (guidance document, version 4, 19 November 2026)",
    url: "https://single-market-economy.ec.europa.eu/document/download/cd1e5e6c-4a4a-4b99-995a-49eb6916187e_en?filename=Digital+Batteries+Passport+-+data+point+by+category.pdf",
  },
} as const;

export const DISCLAIMER_SHORT =
  "Field requirements follow the European Commission's data-points guidance (v4, Nov 2026) for Regulation (EU) 2023/1542. This is a starter tool, not legal advice and not a compliance certificate.";

export const DISCLAIMER =
  "Which fields are required for which battery category follows the Commission's guidance document 'Digital Batteries Passport: data points by category' (version 4, 19 November 2026), which maps each data point to the Regulation (Article 77, Annex VI Part A, Annex XIII). The guidance itself says it is not an official Commission position and adds no legal requirements, so the Regulation text is what counts. " +
  "Checks marked 'Tool check' (formats, ranges, consistency) are this tool's own sanity checks and are not taken from the Regulation. " +
  "The technical standards for the data carrier, unique identifier and data exchange (CEN-CENELEC JTC24, EN 18219 and EN 18220) and the EU digital product passport registry were still being finalised when this was written, so the JSON and pages generated here are a readable starting point, not the final official exchange format. " +
  "Restricted data (legitimate-interest and authority-only data, and data about the individual battery) is not handled by this tool. " +
  "Passing every check here does not mean a battery passport is compliant. Have a qualified person confirm your obligations.";

/** Dates quoted on screen. Re-check them before relying on them. */
export const KEY_DATES = {
  passportFrom: "2027-02-18",
  dueDiligenceFrom: "2027-08-18",
  checkedOn: "2026-12-13",
};
