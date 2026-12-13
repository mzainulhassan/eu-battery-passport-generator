import { useMemo, useState } from "react";
import { FIELDS } from "../rules/fields";
import { autoMap } from "../parsers/autoMap";
import type { ParsedTable } from "../parsers/parseFile";

interface Props {
  fileName: string;
  table: ParsedTable;
  onConfirm: (mapping: Record<string, string>) => void;
  onBack: () => void;
}

export function MappingStep({ fileName, table, onConfirm, onBack }: Props) {
  const initial = useMemo(() => autoMap(table.headers), [table.headers]);
  const [mapping, setMapping] = useState<Record<string, string>>(initial);
  const matched = FIELDS.filter((f) => mapping[f.key]).length;
  const unusedHeaders = table.headers.filter((h) => !Object.values(mapping).includes(h));

  return (
    <section className="card">
      <h2>2. Match your columns</h2>
      <p>
        <strong>{fileName}</strong>: {table.rows.length} batteries, {table.headers.length} columns. {matched} of{" "}
        {FIELDS.length} passport fields matched automatically. Fix any wrong match, or leave a field unmatched if you do not
        have it (it will be reported as missing).
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Passport field</th>
              <th>Data point</th>
              <th>Your column</th>
            </tr>
          </thead>
          <tbody>
            {FIELDS.map((f) => (
              <tr key={f.key}>
                <td>{f.label}</td>
                <td className="muted">{f.no}</td>
                <td>
                  <select
                    aria-label={`Column for ${f.label}`}
                    value={mapping[f.key] ?? ""}
                    onChange={(e) => setMapping({ ...mapping, [f.key]: e.target.value })}
                  >
                    <option value="">(not in my file)</option>
                    {table.headers.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {unusedHeaders.length > 0 && (
        <p className="muted small">Columns in your file that are not used: {unusedHeaders.join(", ")}</p>
      )}
      <div className="row">
        <button className="secondary" onClick={onBack}>
          Back
        </button>
        <button onClick={() => onConfirm(mapping)}>Check my batteries</button>
      </div>
    </section>
  );
}
