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
    <>
      <div className="page-head">
        <h2>Get your batteries passport-ready</h2>
        <p>
          Load your battery data, see what is missing against the EU public data points, fix it here, then download a
          passport page, JSON file and QR code for every battery.
        </p>
      </div>

      <div className="start-grid">
        <section className="card" aria-labelledby="choose">
          <h2 id="choose">Your battery data</h2>
          <p>One row per battery. First row = column names.</p>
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
            <Icon name="upload" size={28} />
            <strong>{busy ? "Reading file..." : "Drop a file here, or browse"}</strong>
            <span>CSV or Excel (.xlsx). Read in your browser, never uploaded.</span>
          </label>
          {error && (
            <p className="error-text" role="alert" style={{ marginTop: 12 }}>
              {error}
            </p>
          )}
          <div className="links">
            <a href={`${base}samples/template.csv`} download>
              Blank template (.csv)
            </a>
            <button className="linkbtn" onClick={onBlank}>
              Start with an empty form
            </button>
          </div>
        </section>

        <section className="card" aria-labelledby="try">
          <h2 id="try">No file handy?</h2>
          <p>Try it with made-up batteries.</p>
          <div className="samples">
            <button className="sample primary" onClick={() => void loadSample("broken.csv", true)}>
              <strong>Open the demo</strong>
              <span>12 batteries with typical mistakes, results shown straight away</span>
            </button>
            <button className="sample" onClick={() => void loadSample("clean.csv")}>
              <strong>Tidy batteries</strong>
              <span>Everything passes</span>
            </button>
            <button className="sample" onClick={() => void loadSample("broken.csv")}>
              <strong>Batteries with problems</strong>
              <span>Go through the column matching step first</span>
            </button>
          </div>
          <div className="links">
            <a href={`${base}samples/broken.xlsx`} download>
              Sample .xlsx to test Excel upload
            </a>
          </div>
        </section>
      </div>
    </>
  );
}
