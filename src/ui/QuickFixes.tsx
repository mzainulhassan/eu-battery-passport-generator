import { useMemo, useState } from "react";
import { FIELD_BY_KEY, FIELDS } from "../rules/fields";
import { allFixes, type Fix } from "../validate/suggest";
import type { Battery } from "../validate/types";
import { serialCopies } from "../passport/serials";

interface Props {
  batteries: Battery[];
  onApply: (fixes: Fix[]) => void;
  onFill: (key: string, value: string, onlyEmpty: boolean) => void;
  onAddMany: (rows: Battery[]) => void;
}

export function QuickFixes({ batteries, onApply, onFill, onAddMany }: Props) {
  const fixes = useMemo(() => allFixes(batteries), [batteries]);
  const groups = useMemo(() => {
    const m = new Map<string, Fix[]>();
    for (const f of fixes) m.set(f.key, [...(m.get(f.key) ?? []), f]);
    return [...m.entries()];
  }, [fixes]);
  const [key, setKey] = useState("manufacturer_name");
  const [value, setValue] = useState("");
  const [onlyEmpty, setOnlyEmpty] = useState(true);
  const [template, setTemplate] = useState(0);
  const [prefix, setPrefix] = useState("");
  const [serials, setSerials] = useState("");
  const copies = batteries[template] ? serialCopies(batteries[template], serials, prefix, batteries) : [];
  const count = batteries.filter((b) => (onlyEmpty ? (b[key] ?? "").trim() === "" : true)).length;

  return (
    <div>
      <h3>Formatting fixes</h3>
      {fixes.length === 0 ? (
        <p className="good-text">Nothing to tidy. Dates, categories, yes/no and links are already in the expected format.</p>
      ) : (
        <>
          <p className="muted">These only change how a value is written, never what it means.</p>
          <ul className="fix-groups">
            {groups.map(([k, list]) => (
              <li key={k} className="fix-group">
                <div>
                  <strong>{FIELD_BY_KEY[k].label}</strong>: {list.length} {list.length === 1 ? "value" : "values"}
                  <div className="muted small">
                    Example: "{list[0].from}" becomes "{list[0].to}"
                  </div>
                </div>
                <button onClick={() => onApply(list)}>Apply to all {list.length}</button>
              </li>
            ))}
          </ul>
          <div className="row">
            <button onClick={() => onApply(fixes)}>Apply all {fixes.length} fixes</button>
          </div>
        </>
      )}

      <h3>Fill a column</h3>
      <p className="muted">
        Same manufacturer, address or responsible operator on every battery? Set it once here.
      </p>
      <div className="form-grid">
        <label>
          Field
          <select value={key} onChange={(e) => setKey(e.target.value)}>
            {FIELDS.filter((f) => f.kind !== "category").map((f) => (
              <option key={f.key} value={f.key}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Value
          <input type="text" value={value} onChange={(e) => setValue(e.target.value)} placeholder={FIELD_BY_KEY[key].example} />
        </label>
      </div>
      <label className="inline-label">
        <input type="checkbox" checked={onlyEmpty} onChange={(e) => setOnlyEmpty(e.target.checked)} /> Only fill empty cells
      </label>
      <button disabled={value.trim() === "" || count === 0} onClick={() => onFill(key, value.trim(), onlyEmpty)}>
        Fill {count} {count === 1 ? "battery" : "batteries"}
      </button>

      <h3>Add many serial numbers of one model</h3>
      <p className="muted">Pick a finished battery as the template, then paste serial numbers, one per line.</p>
      <div className="form-grid">
        <label>
          Template
          <select value={template} onChange={(e) => setTemplate(Number(e.target.value))}>
            {batteries.map((b, i) => <option key={i} value={i}>{b.unique_id || `(row ${i + 2})`}</option>)}
          </select>
        </label>
        <label>
          Identifier starts with
          <input type="text" value={prefix} onChange={(e) => setPrefix(e.target.value)} placeholder="ACME-NMC48-" />
        </label>
        <label>
          Serial numbers
          <textarea rows={4} value={serials} onChange={(e) => setSerials(e.target.value)} />
        </label>
      </div>
      <button disabled={copies.length === 0} onClick={() => { onAddMany(copies); setSerials(""); }}>
        Add {copies.length} {copies.length === 1 ? "battery" : "batteries"}
      </button>
    </div>
  );
}
