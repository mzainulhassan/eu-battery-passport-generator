import { useState } from "react";
import { parseCsvText, parseFile, type ParsedTable } from "../parsers/parseFile";

interface Props {
  onLoaded: (fileName: string, table: ParsedTable, autoRun?: boolean) => void;
  onBlank: () => void;
}

export function Upload({ onLoaded, onBlank }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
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
    <>
      <section className="card hero">
        <h2>See it in 10 seconds</h2>
        <p>
          Load 12 fake batteries with typical data mistakes. See what gets flagged, fix them in the app, then generate
          passport pages with QR codes you can download.
        </p>
        <div className="row">
          <button onClick={() => void loadSample("broken.csv", true)}>Run the live demo</button>
          <button className="secondary" onClick={onBlank}>
            Start with an empty form
          </button>
        </div>
      </section>

      <section className="card">
        <h2>1. Choose your battery data</h2>
        <p>
          One row per battery, first row = column names. CSV or Excel (.xlsx). The file is read in your browser and
          never uploaded.
        </p>
        <label
          className="drop"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void handleFile(e.dataTransfer.files[0]);
          }}
        >
          <input type="file" accept=".csv,.xlsx,.txt" onChange={(e) => void handleFile(e.target.files?.[0])} />
          <span>{busy ? "Reading file..." : "Drop a file here or click to browse"}</span>
        </label>
        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}
        <p className="muted">No file handy? Use the fake sample data, or get the blank template:</p>
        <div className="row">
          <button className="secondary" onClick={() => void loadSample("clean.csv")}>
            Sample: tidy batteries
          </button>
          <button className="secondary" onClick={() => void loadSample("broken.csv")}>
            Sample: batteries with problems
          </button>
          <a className="linkbtn" href={`${base}samples/template.csv`} download>
            Download blank template (.csv)
          </a>
          <a className="linkbtn" href={`${base}samples/broken.xlsx`} download>
            Download sample .xlsx
          </a>
        </div>
      </section>
    </>
  );
}
