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
      name="Battery Passport"
      mark="BP"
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
              <h2>{fileName}</h2>
              <p>
                {results.length} {results.length === 1 ? "battery" : "batteries"} checked against {FIELDS.length} public passport
                fields. Fix what is flagged, then download the passports.
              </p>
            </div>
            <div className="head-actions">
              <button className="secondary" disabled={!store.canUndo} onClick={store.undo}>Undo</button>
              <button className="secondary" onClick={reset}>Start over</button>
            </div>
          </div>
          <section className="card">
            <div className="stats">
              <div className="stat"><b>{results.length}</b><span>batteries</span></div>
              <div className="stat bad"><b>{errored}</b><span>with errors</span></div>
              <div className="stat warn"><b>{warnOnly}</b><span>warnings only</span></div>
              <div className="stat good"><b>{clean}</b><span>no issues</span></div>
            </div>
            <div className="tabs" role="tablist">
              {([["batteries", "Batteries"], ["fixes", `Quick fixes${fixCount ? ` (${fixCount})` : ""}`], ["passports", "Passports and export"], ["rules", "Rules"]] as [Tab, string][]).map(([k, label]) => (
                <button key={k} role="tab" aria-selected={tab === k} className={`tab ${tab === k ? "active" : ""}`} onClick={() => setTab(k)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="tab-body">
              {tab === "batteries" && (
                <BatteryList batteries={store.batteries} results={results} onSetField={store.setField} onRemove={store.remove} onDuplicate={store.duplicate} onAdd={store.add} />
              )}
              {tab === "fixes" && <QuickFixes batteries={store.batteries} onApply={store.applyAll} onFill={store.fillColumn} onAddMany={store.addMany} />}
              {tab === "passports" && <PassportsTab batteries={store.batteries} results={results} baseUrl={baseUrl} onBaseUrl={setBaseUrl} fileName={fileName} />}
              {tab === "rules" && <RulesTab />}
            </div>
          </section>
        </>
      )}
    </Shell>
  );
}
