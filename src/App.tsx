import { useEffect, useMemo, useState } from "react";
import { applyMapping } from "./parsers/autoMap";
import { autoMap } from "./parsers/autoMap";
import type { ParsedTable } from "./parsers/parseFile";
import { CONFIG } from "./config";
import { FIELDS } from "./rules/fields";
import { loadSaved, save } from "./state/storage";
import { useBatteries } from "./state/useBatteries";
import { validateAll } from "./validate/validate";
import { BatteryList } from "./ui/BatteryList";
import { Disclaimer } from "./ui/Disclaimer";
import { Shell, type Step } from "./ui/Shell";
import { DISCLAIMER_SHORT } from "./rules/sources";
import { MappingStep } from "./ui/MappingStep";
import { PassportsTab } from "./ui/PassportsTab";
import { QuickFixes } from "./ui/QuickFixes";
import { RulesTab } from "./ui/RulesTab";
import { Upload } from "./ui/Upload";
import { allFixes } from "./validate/suggest";

type Stage = "upload" | "map" | "work";
type Tab = "batteries" | "fixes" | "passports" | "rules";

export function App() {
  const [stage, setStage] = useState<Stage>("upload");
  const [fileName, setFileName] = useState("");
  const [table, setTable] = useState<ParsedTable | null>(null);
  const [tab, setTab] = useState<Tab>("batteries");
  const [baseUrl, setBaseUrlState] = useState(loadSaved().baseUrl ?? "https://passports.example.com");
  const store = useBatteries();
  const results = useMemo(() => validateAll(store.batteries), [store.batteries]);
  const fixCount = useMemo(() => allFixes(store.batteries).length, [store.batteries]);

  // Edits live only in memory, so ask before a reload or tab close throws them away.
  const dirty = store.canUndo;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const setBaseUrl = (v: string) => {
    setBaseUrlState(v);
    save({ baseUrl: v });
  };

  const run = (name: string, t: ParsedTable, mapping: Record<string, string>) => {
    setFileName(name);
    store.load(applyMapping(t.rows, mapping));
    setTab("batteries");
    setStage("work");
  };

  const onLoaded = (name: string, t: ParsedTable, autoRun?: boolean) => {
    setFileName(name);
    setTable(t);
    if (autoRun) run(name, t, autoMap(t.headers));
    else setStage("map");
  };

  const startBlank = () => {
    setFileName("my-batteries.csv");
    store.load([]);
    store.add();
    setTab("batteries");
    setStage("work");
  };

  const reset = () => {
    store.load([]);
    setTable(null);
    setStage("upload");
  };

  const errored = results.filter((r) => r.errors > 0).length;
  const warnOnly = results.filter((r) => r.errors === 0 && r.warnings > 0).length;
  const clean = results.length - errored - warnOnly;

  const at = stage === "upload" ? 0 : stage === "map" ? 1 : 2;
  const labels = ["Load battery data", "Match columns", "Review and export"];
  const steps: Step[] = labels.map((label, i) => ({ label, state: i < at ? "done" : i === at ? "current" : "todo" }));

  return (
    <Shell
      name="Cellpass"
      tagline="EU Regulation 2023/1542"
      steps={steps}
      title={labels[at]}
      notice={DISCLAIMER_SHORT}
      sourcesTitle="Sources and disclaimer"
      sources={<Disclaimer />}
      repoUrl={CONFIG.repoUrl}
      contact={CONFIG.contact.href ? { href: CONFIG.contact.href, label: CONFIG.contact.label } : undefined}
    >
      {stage === "upload" && <Upload onLoaded={onLoaded} onBlank={startBlank} />}
      {stage === "map" && table && (
        <MappingStep fileName={fileName} table={table} onConfirm={(m) => run(fileName, table, m)} onBack={() => setStage("upload")} />
      )}

      {stage === "work" && (
        <>
          <div className="page-head with-actions">
            <div>
              <h2>Results</h2>
              <p>
                {fileName}, checked against {FIELDS.length} public passport fields
              </p>
            </div>
            <div className="head-actions">
              <button className="secondary" disabled={!store.canUndo} onClick={store.undo}>Undo</button>
              <button className="secondary" onClick={reset}>Start over</button>
            </div>
          </div>
          <section className="card">
            <p className="verdict-title">
              {errored > 0 ? (
                <>
                  <em>{errored}</em> of {results.length} {results.length === 1 ? "battery needs" : "batteries need"} fixes before export
                </>
              ) : (
                `No errors in ${results.length} ${results.length === 1 ? "battery" : "batteries"}`
              )}
            </p>
            <div className="meter" aria-hidden="true">
              {results.length > 0 &&
                ([["m-bad", errored], ["m-warn", warnOnly], ["m-good", clean]] as const).map(([cls, n]) => (
                  <span key={cls} className={cls} style={{ width: `${(n / results.length) * 100}%` }} />
                ))}
            </div>
            <ul className="legend">
              <li><i className="m-bad" /><b>{errored}</b> with errors</li>
              <li><i className="m-warn" /><b>{warnOnly}</b> warnings only</li>
              <li><i className="m-good" /><b>{clean}</b> no issues</li>
            </ul>
          </section>
            <div className="tabs" role="tablist">
              {([["batteries", "Batteries"], ["fixes", `Quick fixes${fixCount ? ` (${fixCount})` : ""}`], ["passports", "Passports and export"], ["rules", "Rules"]] as [Tab, string][]).map(([k, label]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>
          <section className="card" role="tabpanel">
              {tab === "batteries" && (
                <BatteryList batteries={store.batteries} results={results} onSetField={store.setField} onRemove={store.remove} onDuplicate={store.duplicate} onAdd={store.add} />
              )}
              {tab === "fixes" && <QuickFixes batteries={store.batteries} onApply={store.applyAll} onFill={store.fillColumn} onAddMany={store.addMany} />}
              {tab === "passports" && <PassportsTab batteries={store.batteries} results={results} baseUrl={baseUrl} onBaseUrl={setBaseUrl} fileName={fileName} />}
              {tab === "rules" && <RulesTab />}
          </section>
        </>
      )}
    </Shell>
  );
}
