import assert from "node:assert/strict";
import { test } from "node:test";
import { guard, project } from "./project.mjs";

const OK = "wow-guard deps: every dependency is in dependencies.json with a reason\n";
const CRATE = '[package]\nname = "a"\n\n[dependencies]\nserde = "1"\nlocal = { path = "../b" }\n';

test("passes when every dependency has a reason", () => {
  const root = project({
    "package.json": { devDependencies: { oxlint: "1.91.0" } },
    "packages/app/package.json": { dependencies: { react: "19", ui: "workspace:*" } },
    "crates/a/Cargo.toml": CRATE,
    "Cargo.toml": '[workspace]\nmembers = ["crates/a"]\n',
    "dependencies.json": {
      npm: { ".": { oxlint: "lint" }, "packages/app": { react: "the UI" } },
      cargo: { "crates/a": { serde: "the wire format" } },
    },
  });
  assert.deepEqual(guard(root, "deps"), { status: 0, stdout: OK, stderr: "" });
});

test("DOM-level test tools are not browsers: jsdom, happy-dom and the UI SDK pass (wow 2)", () => {
  const root = project({
    "package.json": {
      devDependencies: {
        jsdom: "30",
        "happy-dom": "20",
        "@testing-library/react": "16",
        "@testing-library/user-event": "14",
        "@ui-sdk/core": "0.1.0-beta.23",
      },
    },
    "dependencies.json": {
      npm: {
        ".": {
          jsdom: "a DOM for component tests",
          "happy-dom": "a faster DOM for component tests",
          "@testing-library/react": "renders components into the DOM",
          "@testing-library/user-event": "types and clicks in tests",
          "@ui-sdk/core": "UI behaviours and their testing kit",
        },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), { status: 0, stdout: OK, stderr: "" });
});

test("refuses browser automation given only a plain reason", () => {
  const root = project({
    "package.json": {
      devDependencies: { "@playwright/test": "1", "playwright-chromium": "1" },
      dependencies: { puppeteer: "workspace:*" },
    },
    "crates/a/Cargo.toml": '[package]\nname = "a"\n\n[dev-dependencies]\nthirtyfour = "0.35"\n',
    "dependencies.json": {
      npm: { ".": { "@playwright/test": "golden journeys", "playwright-chromium": "the browser" } },
      cargo: { "crates/a": { thirtyfour: "WebDriver" } },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: crates/a/Cargo.toml: thirtyfour drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "wow-guard deps: package.json: puppeteer drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "wow-guard deps: package.json: @playwright/test drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "wow-guard deps: package.json: playwright-chromium drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "",
    ].join("\n"),
  });
});

test("refuses headless browsers for the edge and serverless without a runtime or browser entry", () => {
  const root = project({
    "package.json": { dependencies: { "@cloudflare/puppeteer": "1", "@sparticuz/chromium": "1" } },
    "dependencies.json": {
      npm: {
        ".": { "@cloudflare/puppeteer": "renders PDFs", "@sparticuz/chromium": "the browser" },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: package.json: @cloudflare/puppeteer drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "wow-guard deps: package.json: @sparticuz/chromium drives a browser, so list it under browser in dependencies.json with what its tests catch that nothing faster can (wow 2)",
      "",
    ].join("\n"),
  });
});

test("product code may run a headless browser listed under runtime", () => {
  const root = project({
    "package.json": { devDependencies: { oxlint: "1.91.0" } },
    "apps/pdf/package.json": { dependencies: { "playwright-core": "1", hono: "4" } },
    "crates/render/Cargo.toml":
      '[package]\nname = "render"\n\n[dependencies]\nchromiumoxide = "0.7"\n',
    "dependencies.json": {
      npm: { ".": { oxlint: "lint" }, "apps/pdf": { hono: "the server" } },
      runtime: {
        npm: { "apps/pdf": { "playwright-core": "renders PDFs" } },
        cargo: { "crates/render": { chromiumoxide: "renders slides" } },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), { status: 0, stdout: OK, stderr: "" });
});

test("a browser test passes under browser, with what it catches", () => {
  const root = project({
    "package.json": { devDependencies: { "@playwright/test": "1", oxlint: "1.91.0" } },
    "crates/a/Cargo.toml": '[package]\nname = "a"\n\n[dev-dependencies]\nthirtyfour = "0.35"\n',
    "dependencies.json": {
      npm: { ".": { oxlint: "lint" } },
      browser: {
        npm: { ".": { "@playwright/test": "Word pages in Safari: layout no DOM test can see" } },
        cargo: { "crates/a": { thirtyfour: "the checkout in a real browser: money" } },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), { status: 0, stdout: OK, stderr: "" });
});

test("a browser entry needs a reason, a browser and a manifest that uses it", () => {
  const root = project({
    "package.json": { devDependencies: { "@playwright/test": "1", vitest: "4" } },
    "dependencies.json": {
      npm: { ".": {} },
      browser: {
        npm: {
          ".": { "@playwright/test": " ", vitest: "unit tests", cypress: "journeys" },
          "apps/old": { "@playwright/test": "journeys" },
        },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: dependencies.json: browser . lists @playwright/test without a reason",
      "wow-guard deps: dependencies.json: browser . lists vitest, which drives no browser; give its reason under npm",
      "wow-guard deps: dependencies.json: browser . lists cypress, which package.json doesn't use",
      'wow-guard deps: dependencies.json: browser npm "apps/old" has no manifest',
      "",
    ].join("\n"),
  });
});

test("runtime can't allow a dev dependency, which is a check, not product", () => {
  const root = project({
    "package.json": { devDependencies: { "playwright-core": "1" } },
    "crates/a/Cargo.toml": '[package]\nname = "a"\n\n[dev-dependencies]\nchromiumoxide = "0.7"\n',
    "dependencies.json": {
      runtime: {
        npm: { ".": { "playwright-core": "renders PDFs" } },
        cargo: { "crates/a": { chromiumoxide: "renders slides" } },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: crates/a/Cargo.toml: chromiumoxide is under runtime, so make it a product dependency (wow 2)",
      "wow-guard deps: package.json: playwright-core is under runtime, so make it a product dependency (wow 2)",
      "",
    ].join("\n"),
  });
});

test("runtime can't allow a test runner or WebDriver", () => {
  const root = project({
    "package.json": { dependencies: { "@playwright/test": "1", "selenium-webdriver": "4" } },
    "dependencies.json": {
      runtime: {
        npm: { ".": { "@playwright/test": "renders PDFs", "selenium-webdriver": "scrapes" } },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: package.json: @playwright/test only drives browser tests, so runtime can't allow it (wow 2)",
      "wow-guard deps: package.json: selenium-webdriver only drives browser tests, so runtime can't allow it (wow 2)",
      "",
    ].join("\n"),
  });
});

test("a runtime entry needs a reason, a browser and a manifest that uses it", () => {
  const root = project({
    "package.json": {},
    "apps/pdf/package.json": { dependencies: { "puppeteer-core": "24", react: "19" } },
    "dependencies.json": {
      npm: { ".": {} },
      runtime: {
        npm: {
          "apps/pdf": { "puppeteer-core": " ", "playwright-core": "renders PDFs", react: "the UI" },
          "apps/old": { "puppeteer-core": "renders PDFs" },
        },
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      "wow-guard deps: dependencies.json: runtime apps/pdf lists puppeteer-core without a reason",
      "wow-guard deps: dependencies.json: runtime apps/pdf lists playwright-core, which apps/pdf/package.json doesn't use",
      "wow-guard deps: dependencies.json: runtime apps/pdf lists react, which drives no browser; give its reason under npm",
      'wow-guard deps: dependencies.json: runtime npm "apps/old" has no manifest',
      "",
    ].join("\n"),
  });
});

test("every dependency is recorded with a reason, and the record can't go stale", () => {
  const root = project({
    "package.json": { dependencies: { react: "19", zod: "4", vite: "8" } },
    "apps/web/package.json": { dependencies: { lexical: "1" } },
    "crates/a/Cargo.toml": CRATE,
    "dependencies.json": {
      npm: {
        ".": { react: "the UI", zod: " ", gone: "was used" },
        "apps/old": {},
        "apps/web": ["lexical"],
      },
    },
  });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr: [
      'wow-guard deps: crates/a/Cargo.toml: add "crates/a" to dependencies.json under cargo',
      'wow-guard deps: dependencies.json: npm "apps/web" maps each dependency to its reason',
      "wow-guard deps: package.json: vite is not in dependencies.json",
      "wow-guard deps: dependencies.json: . lists zod without a reason",
      "wow-guard deps: dependencies.json: . lists gone, which package.json doesn't use",
      'wow-guard deps: dependencies.json: npm "apps/old" has no manifest',
      "",
    ].join("\n"),
  });
});

test("fails without dependencies.json", () => {
  const root = project({ "package.json": {} });
  assert.deepEqual(guard(root, "deps"), {
    status: 1,
    stdout: "",
    stderr:
      "wow-guard deps: dependencies.json is missing: map each manifest's directory to { name: reason }\n",
  });
});
