import type { Category } from "../rules/fields";

export type Severity = "error" | "warning";
export type Battery = Record<string, string>;

export interface Issue {
  ruleId: string;
  severity: Severity;
  /** Field key the issue is about, if any. */
  field?: string;
  message: string;
}

export interface BatteryResult {
  index: number;
  id: string;
  category: Category | null;
  issues: Issue[];
  errors: number;
  warnings: number;
}

export interface RuleInfo {
  id: string;
  title: string;
  severity: Severity;
  /** "official": the requirement comes from the Regulation or the Commission guidance. "tool": this tool's own check. */
  basis: "official" | "tool";
  source: string;
}
