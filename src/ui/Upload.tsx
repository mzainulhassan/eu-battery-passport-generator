import { useState } from "react";
import { Icon } from "./icons";
import { parseCsvText, parseFile, type ParsedTable } from "../parsers/parseFile";

interface Props {
  onLoaded: (fileName: string, table: ParsedTable, autoRun?: boolean) => void;
  onBlank: () => void;
}

export function Upload({ onLoaded, onBlank }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const base = import.meta.env.BASE_URL;

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const table = await parseFile(file);
      if (table.rows.length === 0) throw new Error("No data rows found. The first row must contain column headers.");
      onLoaded(file.name, table);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read this file.");
    } finally {
      setBusy(false);
    }
  };

  const loadSample = async (name: string, autoRun = false) => {
    setError("");
    try {
      const res = await fetch(`${base}samples/${name}`);
      if (!res.ok) throw new Error("Sample file not found.");
      onLoaded(name, parseCsvText(await res.text()), autoRun);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load the sample.");
    }
  };

  return (
    <div className="start">
      <div className="page-head">
        <h2>Get your batteries passport-ready</h2>
        <p>See what is missing against the EU public data points, fix it here, then download a passport page and QR code for every battery.</p>
      </div>

      <section className="card" aria-label="Your battery data">
        <label
          className={over ? "drop over" : "drop"}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            void handleFile(e.dataTransfer.files[0]);
          }}
        >
          <input type="file" accept=".csv,.xlsx,.txt" onChange={(e) => void handleFile(e.target.files?.[0])} />
          <Icon name="upload" size={32} />
          <strong>{busy ? "Reading file..." : "Drop a file here, or browse"}</strong>
          <span>CSV or Excel. Read in your browser, never uploaded.</span>
        </label>
        <p className="hint">
          One battery per row. <a href={`${base}samples/template.csv`} download>Download a blank template</a> or{" "}
          <button className="linkbtn" onClick={onBlank}>start with an empty form</button>
        </p>
        {error && (
          <p className="error-text hint" role="alert">
            {error}
          </p>
        )}
      </section>

      <h3>No file handy? Try made-up batteries</h3>
      <div className="list">
        <button className="list-row" onClick={() => void loadSample("broken.csv", true)}>
          <span><strong>Open the demo</strong><small>12 batteries with typical mistakes, results straight away</small></span>
        </button>
        <button className="list-row" onClick={() => void loadSample("broken.csv")}>
          <span><strong>Start from column matching</strong><small>The same batteries, one step earlier</small></span>
        </button>
        <button className="list-row" onClick={() => void loadSample("clean.csv")}>
          <span><strong>Tidy batteries</strong><small>Everything passes</small></span>
        </button>
      </div>
      <p className="hint">
        <a href={`${base}samples/broken.xlsx`} download>Download a sample Excel file</a>
      </p>
    </div>
  );
}
