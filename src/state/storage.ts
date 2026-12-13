const KEY = "eu-battery-passport-generator:v1";

interface Saved {
  baseUrl?: string;
}

export function loadSaved(): Saved {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Saved;
  } catch {
    return {};
  }
}

export function save(patch: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...loadSaved(), ...patch }));
  } catch {
    /* storage can be unavailable (private mode); the app works without it */
  }
}
