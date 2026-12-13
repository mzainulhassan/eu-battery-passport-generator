export function num(raw: string | undefined): number | null {
  if (raw === undefined) return null;
  const s = raw.trim().replace(/\s/g, "");
  if (s === "") return null;
  // Accept 1,234.5 style. A lone comma is not guessed as a decimal separator.
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) && /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s.replace(/,/g, "")) ? n : null;
}

/** YYYY-MM with a real month. */
export function isYearMonth(s: string): boolean {
  const m = /^(\d{4})-(\d{2})$/.exec(s);
  if (!m) return false;
  const month = Number(m[2]);
  return month >= 1 && month <= 12 && Number(m[1]) >= 1990;
}

export function isHttpUrl(s: string): boolean {
  try {
    const u = new URL(s);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

export function isEmail(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

/** Safe in a web address path without encoding: letters, digits, dot, dash, underscore. */
export function isUrlSafeId(s: string): boolean {
  return /^[A-Za-z0-9._-]+$/.test(s);
}

export function currentYearMonth(now = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}
