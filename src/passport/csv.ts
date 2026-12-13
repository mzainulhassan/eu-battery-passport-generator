/** Escapes one CSV cell. Cells that start with = + - @ get a leading apostrophe so spreadsheets do not run them as formulas. */
export function csvCell(value: string): string {
  let s = value;
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(headers: string[], rows: string[][]): string {
  return [headers, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/** Plain CSV of the user's own data. No formula guard, so their values come back exactly as typed. */
export function toCsvRaw(headers: string[], rows: string[][]): string {
  const q = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [headers, ...rows].map((r) => r.map(q).join(",")).join("\r\n") + "\r\n";
}
