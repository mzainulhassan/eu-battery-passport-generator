import { DISCLAIMER, DISCLAIMER_SHORT, SOURCES } from "../rules/sources";

export function Disclaimer() {
  return (
    <div className="notice">
      <strong>{DISCLAIMER_SHORT}</strong>
      <details>
        <summary>Official documents used, and the full disclaimer</summary>
        <ul>
          {Object.values(SOURCES).map((s) => (
            <li key={s.id}>
              <a href={s.url} target="_blank" rel="noreferrer">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <p>{DISCLAIMER}</p>
      </details>
    </div>
  );
}
