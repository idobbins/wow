// The core user flows in .wow/core-flows.jsonl (wow 4): each marked covered, partly or uncovered
// by scenarios, and each gap naming the issue that closes it (wow 13). docs/reliability.md has
// the format. Whether that issue is still open lives in Linear, which no check calls (wow 4).
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readRecords, RECORD, text, texts } from "./records.mjs";

export const FLOWS = ".wow/core-flows.jsonl";
const DOC = "https://github.com/idobbins/wow/blob/main/docs/reliability.md#core-flows";

const STATUSES = ["covered", "partly", "uncovered"];
const an = (status) => (status === "uncovered" ? "an uncovered" : `a ${status}`);
const FIELDS = {
  ...RECORD,
  title: [true, (v) => text(v) && !/[\r\n]/.test(v), "one line of text"],
  status: [true, (v) => STATUSES.includes(v), "covered, partly or uncovered"],
  scenarios: [true, texts, "a list of the checks that drive the flow"],
  issue: [
    false,
    (v) => typeof v === "string" && /^[A-Z][A-Z0-9]*-[1-9]\d*$/.test(v),
    'an issue identifier, like "ENG-12"',
  ],
};

/** Problems with `source`, the flow list's text; empty when it's sound. */
export function flowsProblems(source) {
  return readRecords(FLOWS, source, FIELDS, (flow, problem) => {
    const scenarios = texts(flow.scenarios) ? flow.scenarios.length : 0;
    if (flow.status === "covered" && "issue" in flow)
      problem(`a covered flow names no "issue"; its gap is closed`);
    if (flow.status !== "uncovered" && texts(flow.scenarios) && scenarios === 0)
      problem(`${an(flow.status)} flow names the scenarios that drive it`);
    if (flow.status === "uncovered" && scenarios > 0)
      problem(`an uncovered flow has no scenarios; mark it partly`);
    if ((flow.status === "partly" || flow.status === "uncovered") && !("issue" in flow))
      problem(`${an(flow.status)} flow needs "issue", the one that closes its gap (wow 13)`);
  });
}

/** Problems for the project at `root`; empty when its flow list is sound. */
export function flows(root) {
  const file = join(root, FLOWS);
  if (!existsSync(file))
    return [`${FLOWS} is missing: list the core user flows there, one per line (${DOC})`];
  return flowsProblems(readFileSync(file, "utf8"));
}
