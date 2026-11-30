#!/usr/bin/env node
// `wow-guard deps|dashes|core-flows|all`, run from the project root.
// Config: package.json's "wow" key.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { dashes } from "../guards/dashes.mjs";
import { deps } from "../guards/deps.mjs";
import { flows, FLOWS } from "../guards/flows.mjs";
import { skipWithout } from "../guards/records.mjs";

const GUARDS = {
  deps: { run: (root) => deps(root), ok: "every dependency is in dependencies.json with a reason" },
  dashes: { run: (root, wow) => dashes(root, wow.dashes), ok: "the product shows no em dash" },
  // `all` skips a project with no flow list yet, so pinning a newer wow doesn't fail (wow 9).
  "core-flows": {
    run: (root) => flows(root),
    skip: skipWithout(FLOWS, "core-flows"),
    ok: "every flow is sound, and every gap names its issue",
  },
};

const [command] = process.argv.slice(2);
const names = command === "all" ? Object.keys(GUARDS) : GUARDS[command] ? [command] : null;
if (!names) {
  console.error(`usage: wow-guard ${Object.keys(GUARDS).join("|")}|all`);
  process.exit(2);
}

const root = process.cwd();
const wow = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).wow ?? {};
let failed = false;
for (const name of names) {
  const guard = GUARDS[name];
  const skipped = command === "all" && guard.skip?.(root);
  if (skipped) {
    console.log(`wow-guard ${name}: ${skipped}`);
    continue;
  }
  const problems = guard.run(root, wow);
  for (const problem of problems) console.error(`wow-guard ${name}: ${problem}`);
  if (problems.length === 0) console.log(`wow-guard ${name}: ${guard.ok}`);
  failed ||= problems.length > 0;
}
process.exit(failed ? 1 : 0);
