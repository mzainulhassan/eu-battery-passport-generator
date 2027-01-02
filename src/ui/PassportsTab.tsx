import { useEffect, useMemo, useState } from "react";
import { baseUrlProblem, buildZip, isPlaceholderBase, passportHtml, passportJson, planPassports, qrSvg } from "../passport/build";
import { toCsv, toCsvRaw } from "../passport/csv";
import { FIELDS } from "../rules/fields";
import { ruleInfo } from "../validate/catalog";
import type { Battery, BatteryResult } from "../validate/types";
import { download } from "./download";
import { LANGS, type Lang } from "../passport/i18n";
import { parseRegistry, type Published } from "../passport/registry";
import { supplierRequestCsv } from "../passport/sheets";

interface Props {
  batteries: Battery[];
  results: BatteryResult[];
  baseUrl: string;
  onBaseUrl: (v: string) => void;
  fileName: string;
}

export function PassportsTab({ batteries, results, baseUrl, onBaseUrl, fileName }: Props) {
  const ready = useMemo(() => results.filter((r) => r.errors === 0).map((r) => batteries[r.index]), [results, batteries]);
  const blocked = results.length - ready.length;
  const problem = baseUrlProblem(baseUrl);
  const placeholder = isPlaceholderBase(baseUrl);
  const [selected, setSelected] = useState(0);
  const [view, setView] = useState<"page" | "json">("page");
  const [preview, setPreview] = useState<{ html: string; json: string; qr: string; url: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [lang, setLang] = useState<Lang>("en");
  const [published, setPublished] = useState<Published[]>([]);
  const [registryMessage, setRegistryMessage] = useState("");

  const loadRegistry = async (file: File | undefined) => {
    if (!file) return;
    try {
      const entries = parseRegistry(await file.text());
      setPublished(entries);
      setRegistryMessage(`${entries.length} published passport${entries.length === 1 ? "" : "s"} loaded. They keep their addresses and stay in the index.`);
    } catch (e) {
      setPublished([]);
      setRegistryMessage(e instanceof Error ? e.message : "Could not read this file.");
    }
  };
  const moved = published.filter((p) => p.url !== `${baseUrl.trim().replace(/\/+$/, "")}/p/${p.slug}/`).length;

  const idx = Math.min(selected, Math.max(0, ready.length - 1));

  useEffect(() => {
    let cancelled = false;
    if (problem || ready.length === 0) {
      setPreview(null);
      return;
    }
    const p = planPassports(ready, baseUrl, published)[idx];
    void qrSvg(p.url).then((qr) => {
      if (cancelled) return;
      setPreview({ html: passportHtml(p, qr, new Date(), lang), json: JSON.stringify(passportJson(p), null, 2), qr, url: p.url });
    });
    return () => {
      cancelled = true;
    };
  }, [ready, baseUrl, idx, problem, published, lang]);

  const makeZip = async () => {
    setBusy(true);
    setMessage("");
    try {
      const out = await buildZip(ready, baseUrl, new Date(), { lang, published });
      download("battery-passports.zip", out.zip, "application/zip");
      setMessage(`Downloaded battery-passports.zip with ${out.planned.length} passport${out.planned.length === 1 ? "" : "s"}.`);
    } finally {
      setBusy(false);
    }
  };

  const correctedCsv = () =>
    download(
      `${fileName.replace(/\.[^.]+$/, "") || "batteries"}-corrected.csv`,
      toCsvRaw(FIELDS.map((f) => f.key), batteries.map((b) => FIELDS.map((f) => b[f.key] ?? ""))),
      "text/csv;charset=utf-8",
    );

  const issuesCsv = () =>
    download(
      "battery-issues.csv",
      toCsv(
        ["unique_id", "row", "severity", "basis", "rule", "field", "message"],
        results.flatMap((r) => r.issues.map((i) => [r.id, String(r.index + 2), i.severity, ruleInfo(i.ruleId)?.basis === "official" ? "Official" : "Tool check", i.ruleId, i.field ?? "", i.message])),
      ),
      "text/csv;charset=utf-8",
    );

  return (
    <div>
      <h3>Where will the passports be hosted?</h3>
      <p className="muted">
        The QR code on each battery points to a web page. Enter the address of the website folder you will upload the
        generated files to.
      </p>
      <label className="inline-label">
        Public address (https)
        <input type="text" className="wide" value={baseUrl} onChange={(e) => onBaseUrl(e.target.value)} placeholder="https://passports.your-company.com" aria-label="Public address for the passports" />
      </label>
      {problem && <p className="error-text" role="alert">{problem}</p>}
      {!problem && placeholder && (
        <p className="warn-text">This is a placeholder address. Do not print the QR codes until you change it to the real address.</p>
      )}

      <p>
        <strong>{ready.length}</strong> of {results.length} batteries have no errors and can be exported.
        {blocked > 0 && <> {blocked} with errors are left out until you fix them.</>}
      </p>
      <label className="inline-label">
        Published before? Load that export's registry.csv{" "}
        <input type="file" accept=".csv" aria-label="Earlier registry.csv" onChange={(e) => void loadRegistry(e.target.files?.[0])} />
      </label>
      {registryMessage && <p className="muted small" role="status">{registryMessage}</p>}
      {moved > 0 && <p className="warn-text">{moved} published address{moved === 1 ? " does" : "es do"} not match the public address above. Printed QR codes point to the old one.</p>}
      <label className="inline-label">
        Passport page language{" "}
        <select value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
          {Object.entries(LANGS).map(([k, name]) => <option key={k} value={k}>{name}</option>)}
        </select>
        {lang !== "en" && <span className="muted small"> Have the translation checked before publishing.</span>}
      </label>
      <div className="row">
        <button disabled={busy || !!problem || ready.length === 0} onClick={() => void makeZip()}>
          {busy ? "Building..." : "Download passports (.zip)"}
        </button>
        <button className="secondary" onClick={correctedCsv}>Download corrected data (.csv)</button>
        <button className="secondary" onClick={issuesCsv}>Download issues list (.csv)</button>
        <button className="secondary" onClick={() => download("supplier-request.csv", supplierRequestCsv(batteries, results), "text/csv;charset=utf-8")}>Supplier request (.csv)</button>
      </div>
      {message && <p className="good-text" role="status">{message}</p>}

      {ready.length > 0 && !problem && (
        <>
          <h3>Preview</h3>
          <div className="row">
            <label>
              Battery{" "}
              <select value={idx} onChange={(e) => setSelected(Number(e.target.value))} aria-label="Battery to preview">
                {ready.map((b, i) => (
                  <option key={b.__rid} value={i}>{b.unique_id}</option>
                ))}
              </select>
            </label>
            <button className={view === "page" ? "" : "secondary"} onClick={() => setView("page")}>Page</button>
            <button className={view === "json" ? "" : "secondary"} onClick={() => setView("json")}>JSON</button>
            {preview && <span className="muted small">QR points to {preview.url}</span>}
          </div>
          {preview && view === "page" && (
            <iframe title="Passport page preview" className="preview" sandbox="" srcDoc={preview.html} />
          )}
          {preview && view === "json" && <pre className="json">{preview.json}</pre>}
        </>
      )}
      {ready.length === 0 && <p className="muted">Fix the errors in the Batteries tab to unlock the export.</p>}
    </div>
  );
}
