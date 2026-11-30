import { readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";

/** The CSV exports live in ../data relative to the app root. */
export const DATA_DIR = path.resolve(process.cwd(), "..", "data");

export function readCsv(file: string): Record<string, string>[] {
  const text = readFileSync(path.join(DATA_DIR, file), "utf8");
  return parse(text, { columns: true, skip_empty_lines: true, trim: true, bom: true });
}

/** Empty string -> null. */
export const orNull = (v: string | undefined): string | null => (v === undefined || v === "" ? null : v);
