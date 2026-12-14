import { DISCLAIMER, SOURCES } from "../rules/sources";

export function Disclaimer() {
  return (
    <>
      <p className="muted">The checks are based on these official documents:</p>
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
    </>
  );
}
