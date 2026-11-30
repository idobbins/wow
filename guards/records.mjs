// A .wow record file: one JSON object per line, sorted by unique id, with known fields.
import { existsSync } from "node:fs";
import { join } from "node:path";

// UTC to the second, as jq's `now | todate` writes it, so times sort as text.
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
export const text = (v) => typeof v === "string" && v.trim() !== "";
export const texts = (v) => Array.isArray(v) && v.every(text);
const time = (v) => typeof v === "string" && ISO.test(v) && !Number.isNaN(Date.parse(v));
const TIME = "a UTC ISO 8601 time, like 2026-11-16T22:04:00Z";
const ID = [
  true,
  (v) => typeof v === "string" && /^[0-9a-z-]+$/.test(v),
  "lowercase letters, digits and hyphens",
];
// Every .wow record has these: an id that never changes, and when it was made and last changed.
export const RECORD = { id: ID, created: [true, time, TIME], updated: [true, time, TIME] };

/**
 * Reads `source`, the text of `file`: one JSON object per line, sorted by unique id, each field
 * as `fields` says (whether a record must have it, the test its value passes, and what the test
 * asks for). `check(record, problem)` adds the file's own rules. Returns its problems.
 */
export function readRecords(file, source, fields, check) {
  const problems = [];
  const lineOf = new Map();
  let previous = null;
  const lines = source.split("\n");
  if (lines.at(-1) === "") lines.pop();
  lines.forEach((line, i) => {
    const at = `${file}:${i + 1}:`;
    let record;
    try {
      record = JSON.parse(line);
    } catch {}
    if (typeof record !== "object" || record === null || Array.isArray(record))
      return problems.push(`${at} isn't one JSON object`);
    for (const [field, [required, ok, shape]] of Object.entries(fields)) {
      if (!(field in record)) {
        if (required) problems.push(`${at} missing "${field}"`);
      } else if (!ok(record[field])) problems.push(`${at} "${field}" must be ${shape}`);
    }
    for (const field of Object.keys(record))
      if (!(field in fields)) problems.push(`${at} unknown field "${field}"`);
    check(record, (problem) => problems.push(`${at} ${problem}`));
    if (!ID[1](record.id)) return;
    if (lineOf.has(record.id))
      return problems.push(`${at} id ${record.id} is on line ${lineOf.get(record.id)} already`);
    if (previous !== null && record.id < previous)
      problems.push(`${at} id ${record.id} comes after ${previous}; sort the lines by id`);
    previous = record.id;
    lineOf.set(record.id, i + 1);
  });
  return problems;
}

/** `wow-guard all` skips a project without `file` yet: why, or null when it has one to check. */
export const skipWithout = (file, guard) => (root) =>
  existsSync(join(root, file))
    ? null
    : `no ${file} yet, skipped; \`wow-guard ${guard}\` requires it`;
