import { useCallback, useRef, useState } from "react";
import { FIELDS } from "../rules/fields";
import type { Battery } from "../validate/types";
import { applyFixes, type Fix } from "../validate/suggest";

let counter = 0;
export const withRid = (b: Battery): Battery => ({ ...b, __rid: String(++counter) });

export function blankBattery(): Battery {
  const b: Battery = {};
  for (const f of FIELDS) b[f.key] = "";
  b.category = "EV";
  return withRid(b);
}

/** Holds the batteries with undo. Typing in one field is one undo step. */
export function useBatteries() {
  const [batteries, setBatteries] = useState<Battery[]>([]);
  const [history, setHistory] = useState<Battery[][]>([]);
  const lastEdit = useRef("");

  const commit = useCallback(
    (next: Battery[]) => {
      setHistory((h) => [...h.slice(-49), batteries]);
      setBatteries(next);
      lastEdit.current = "";
    },
    [batteries],
  );

  const load = useCallback((rows: Battery[]) => {
    setBatteries(rows.map(withRid));
    setHistory([]);
    lastEdit.current = "";
  }, []);

  const setField = (index: number, key: string, value: string) => {
    const tag = `${batteries[index]?.__rid}:${key}`;
    if (tag !== lastEdit.current) setHistory((h) => [...h.slice(-49), batteries]);
    lastEdit.current = tag;
    setBatteries(batteries.map((b, i) => (i === index ? { ...b, [key]: value } : b)));
  };

  const applyAll = (fixes: Fix[]) => commit(applyFixes(batteries, fixes));
  const remove = (index: number) => commit(batteries.filter((_, i) => i !== index));
  const duplicate = (index: number) => {
    const copy = withRid({ ...batteries[index], unique_id: "" });
    commit([...batteries.slice(0, index + 1), copy, ...batteries.slice(index + 1)]);
  };
  const add = () => commit([...batteries, blankBattery()]);
  const addMany = (rows: Battery[]) => commit([...batteries, ...rows.map(withRid)]);
  const fillColumn = (key: string, value: string, onlyEmpty: boolean) =>
    commit(batteries.map((b) => (onlyEmpty && (b[key] ?? "").trim() !== "" ? b : { ...b, [key]: value })));
  const undo = () => {
    if (history.length === 0) return;
    setBatteries(history[history.length - 1]);
    setHistory(history.slice(0, -1));
    lastEdit.current = "";
  };

  return { batteries, load, setField, applyAll, remove, duplicate, add, addMany, fillColumn, undo, canUndo: history.length > 0 };
}
