import { useState } from "react";
import { CATALOG } from "../validate/catalog";
import { CATEGORIES, CATEGORY_LABEL, FIELDS, NOT_YET_REQUIRED } from "../rules/fields";
import { KEY_DATES, SOURCES } from "../rules/sources";

const LEVEL: Record<string, string> = { M: "Required", C: "Conditional", O: "Optional", "-": "Not needed" };

export function RulesTab() {
  const [basis, setBasis] = useState<"all" | "official" | "tool">("all");
  const rules = CATALOG.filter((r) => basis === "all" || r.basis === basis);
  return (
    <div>
      <h3>When the passport applies</h3>
      <p>
        From <strong>{KEY_DATES.passportFrom}</strong> (18 February 2027) an electric vehicle battery, a light means of transport battery and an
        industrial battery with a capacity above 2 kWh needs a battery passport, reachable through the QR code and a unique identifier
        (Regulation (EU) 2023/1542, Articles 13(6) and 77). Date last checked: {KEY_DATES.checkedOn}.
      </p>

      <h3>Which public fields apply to which category</h3>
      <p className="muted small">From the Commission guidance, data point numbers in the first column.</p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Field</th>
              <th>Reference</th>
              {CATEGORIES.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((f) => (
              <tr key={f.key}>
                <td>{f.no}</td>
                <td>{f.label}</td>
                <td className="muted small">{f.ref}</td>
                {CATEGORIES.map((c) => (
                  <td key={c}>{LEVEL[f.req[c]]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">{CATEGORIES.map((c) => `${c}: ${CATEGORY_LABEL[c]}`).join(". ")}.</p>

      <h3>Public data points not handled (yet)</h3>
      <ul>
        {NOT_YET_REQUIRED.map((n) => (
          <li key={n.no}>
            <strong>{n.no}</strong> {n.label}. <span className="muted">{n.why}.</span>
          </li>
        ))}
      </ul>

      <h3>All checks ({rules.length})</h3>
      <div className="row filters">
        <select value={basis} onChange={(e) => setBasis(e.target.value as typeof basis)} aria-label="Filter by basis">
          <option value="all">Official and tool checks</option>
          <option value="official">Official only</option>
          <option value="tool">Tool checks only</option>
        </select>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Rule</th>
              <th>Severity</th>
              <th>Basis</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((r) => (
              <tr key={r.id}>
                <td>
                  {r.title}
                  <div className="muted small"><code>{r.id}</code></div>
                </td>
                <td>{r.severity}</td>
                <td><span className={`basis ${r.basis}`}>{r.basis === "official" ? "Official" : "Tool check"}</span></td>
                <td className="small">{r.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">
        Documents:{" "}
        {Object.values(SOURCES).map((s) => (
          <a key={s.id} href={s.url} target="_blank" rel="noreferrer" style={{ marginRight: 12 }}>
            {s.label.split(",")[0]}
          </a>
        ))}
      </p>
    </div>
  );
}
