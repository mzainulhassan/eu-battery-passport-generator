import { useId, useMemo, useState } from "react";
import { FIELDS, type FieldDef } from "../rules/fields";
import { ruleInfo } from "../validate/catalog";
import { suggestFix } from "../validate/suggest";
import type { Battery, BatteryResult, Issue } from "../validate/types";

interface Props {
  batteries: Battery[];
  results: BatteryResult[];
  onSetField: (index: number, key: string, value: string) => void;
  onRemove: (index: number) => void;
  onDuplicate: (index: number) => void;
  onAdd: () => void;
}

type Filter = "all" | "errors" | "warnings" | "clean";
const GROUPS = ["Identity", "Battery", "Performance", "Marking and documents"] as const;

function FieldInput({ f, value, issues, onChange }: { f: FieldDef; value: string; issues: Issue[]; onChange: (v: string) => void }) {
  const suggestion = suggestFix(f.key, value);
  const id = useId();
  const bad = issues.some((i) => i.severity === "error");
  return (
    <div className={`field ${bad ? "has-error" : issues.length ? "has-warning" : ""}`}>
      <label htmlFor={id}>
        {f.label}
        {f.unit ? <span className="muted"> ({f.unit})</span> : null}
      </label>
      {f.kind === "category" ? (
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">(choose)</option>
          <option value="EV">EV</option>
          <option value="LMT">LMT</option>
          <option value="INDUSTRIAL">INDUSTRIAL</option>
          {value && !["", "EV", "LMT", "INDUSTRIAL"].includes(value) && <option value={value}>{value}</option>}
        </select>
      ) : f.kind === "longtext" ? (
        <textarea id={id} rows={2} value={value} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} type="text" value={value} placeholder={f.example} onChange={(e) => onChange(e.target.value)} />
      )}
      {issues.map((i) => (
        <p key={i.ruleId + i.message} className={i.severity === "error" ? "error-text small" : "warn-text small"}>
          {i.message}
        </p>
      ))}
      {suggestion !== null && (
        <button className="suggest" onClick={() => onChange(suggestion)}>
          Change to "{suggestion}"
        </button>
      )}
    </div>
  );
}

export function BatteryList({ batteries, results, onSetField, onRemove, onDuplicate, onAdd }: Props) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [page, setPage] = useState(0);
  const PAGE = 25;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return results.filter((r) => {
      if (filter === "errors" && r.errors === 0) return false;
      if (filter === "warnings" && !(r.errors === 0 && r.warnings > 0)) return false;
      if (filter === "clean" && (r.errors > 0 || r.warnings > 0)) return false;
      if (q && !`${r.id} ${batteries[r.index].model_id ?? ""} ${batteries[r.index].manufacturer_name ?? ""}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [results, filter, query, batteries]);

  const pages = Math.max(1, Math.ceil(visible.length / PAGE));
  const shown = visible.slice(Math.min(page, pages - 1) * PAGE, Math.min(page, pages - 1) * PAGE + PAGE);

  const toggle = (rid: string) => {
    const next = new Set(open);
    if (next.has(rid)) next.delete(rid);
    else next.add(rid);
    setOpen(next);
  };

  return (
    <div>
      <div className="row filters">
        <input type="search" placeholder="Search identifier, model or manufacturer" value={query} onChange={(e) => { setQuery(e.target.value); setPage(0); }} aria-label="Search batteries" />
        <select value={filter} onChange={(e) => { setFilter(e.target.value as Filter); setPage(0); }} aria-label="Filter batteries">
          <option value="all">All batteries</option>
          <option value="errors">With errors</option>
          <option value="warnings">Warnings only</option>
          <option value="clean">No issues</option>
        </select>
        <button className="secondary" onClick={onAdd}>
          Add a battery
        </button>
      </div>
      <ul className="invoice-list">
        {shown.map((r) => {
          const b = batteries[r.index];
          const rid = b.__rid;
          const isOpen = open.has(rid);
          const status = r.errors ? "error" : r.warnings ? "warning" : "clean";
          return (
            <li key={rid} className={`invoice ${status}`}>
              <button className="invoice-head" aria-expanded={isOpen} onClick={() => toggle(rid)}>
                <span className="chev">{isOpen ? "▾" : "▸"}</span>
                <strong>{r.id}</strong>
                <span className="muted">{r.category ?? "no category"}</span>
                <span className="spacer" />
                {r.errors > 0 && <span className="badge error">{r.errors} {r.errors === 1 ? "error" : "errors"}</span>}
                {r.warnings > 0 && <span className="badge warning">{r.warnings} {r.warnings === 1 ? "warning" : "warnings"}</span>}
                {r.errors === 0 && r.warnings === 0 && <span className="badge ok">no issues</span>}
              </button>
              {isOpen && (
                <div className="issues">
                  {r.issues.length > 0 && (
                    <ul className="issue-summary">
                      {r.issues.map((i) => (
                        <li key={i.ruleId + i.message}>
                          <span className={`badge ${i.severity}`}>{i.severity}</span>{" "}
                          <span className={`basis ${ruleInfo(i.ruleId)?.basis ?? "tool"}`}>{ruleInfo(i.ruleId)?.basis === "official" ? "Official" : "Tool check"}</span>{" "}
                          {i.message}
                        </li>
                      ))}
                    </ul>
                  )}
                  {GROUPS.map((g) => (
                    <fieldset key={g} className="group">
                      <legend>{g}</legend>
                      <div className="form-grid">
                        {FIELDS.filter((f) => f.group === g).map((f) => (
                          <FieldInput key={f.key} f={f} value={b[f.key] ?? ""} issues={r.issues.filter((i) => i.field === f.key)} onChange={(v) => onSetField(r.index, f.key, v)} />
                        ))}
                      </div>
                    </fieldset>
                  ))}
                  <div className="row">
                    <button className="secondary" onClick={() => onDuplicate(r.index)}>Duplicate</button>
                    <button className="secondary danger" onClick={() => onRemove(r.index)}>Remove this battery</button>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {visible.length === 0 && <p className="muted">No batteries match.</p>}
      {pages > 1 && (
        <div className="row pager">
          <button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
          <span className="muted">Page {Math.min(page, pages - 1) + 1} of {pages}</span>
          <button className="secondary" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </div>
  );
}
