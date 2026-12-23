import { createRequire } from "node:module";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const require = createRequire(
  resolve(process.env.WILL_TEST_ROOT || ".", "package.json"),
);
const { chromium } = require("playwright");
const { default: AxeBuilder } = require("@axe-core/playwright");
const origin = "http://127.0.0.1:4597";
const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: "4597" },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await once(server.stdout, "data");
  browser = await chromium.launch({
    channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
  });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 930 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  const errors = [],
    requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.setDefaultTimeout(5000);
  await page.route("**/*", (r) =>
    r
      .request()
      .url()
      .startsWith(origin + "/")
      ? r.continue()
      : r.abort(),
  );
  const shot = async (name) => {
    if (process.env.CY_SHOTS)
      await page.screenshot({
        path: resolve(process.env.CY_SHOTS, name + ".png"),
      });
  };
  await page.goto(origin + "/#projects");
  await page.locator('[data-project="cy-uniform"]').waitFor();
  await shot("projects");
  await page.locator('[data-project="cy-uniform"]').click();
  const link = page.locator(
    '#project-dialog a[href="/projects/cy-uniform/demo/"]',
  );
  await link.waitFor();
  await page.locator('#project-dialog a[href="/projects/cy-uniform/"]').click();
  await page.waitForURL(origin + "/projects/cy-uniform/");
  await page
    .locator('a[href="https://cy-memoire-pilot.onrender.com/shop/cy/"]')
    .filter({ hasText: "Visit pilot shop" })
    .waitFor();
  const primary = page.locator(".case-actions .primary");
  assert.equal(await primary.count(), 1);
  assert.equal(
    await primary.getAttribute("href"),
    "/projects/cy-uniform/demo/",
  );
  await shot("case");
  // Stub copy for both outcomes without reading or overwriting the system clipboard.
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async () => {
          throw new Error("denied");
        },
      },
    }),
  );
  const copy = page.getByRole("button", { name: "Copy project link" });
  await copy.click();
  const field = page.locator("#share-fallback input");
  await field.waitFor();
  assert.ok(
    await field.evaluate(
      (el) =>
        document.activeElement === el &&
        el.selectionEnd === el.value.length &&
        el.selectionStart === 0,
    ),
  );
  await page.evaluate(() => {
    navigator.clipboard.writeText = async (text) => {
      document.body.dataset.copied = text;
    };
  });
  await copy.click();
  assert.equal(
    await page.locator("body").getAttribute("data-copied"),
    "https://me-myself.limziwei2004.workers.dev/projects/cy-uniform/",
  );
  assert.ok(await field.isHidden());
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 930 });
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    if (width === 390) await shot("case-phone");
  }
  page.on("request", (r) => requests.push([r.url(), r.method()]));
  await page.getByRole("link", { name: /Try staff demo/ }).click();
  await page.waitForURL(origin + "/projects/cy-uniform/demo/");
  const tap = (id) => page.locator("#" + id).click();
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  const axe = async () =>
    assert.deepEqual(
      (await new AxeBuilder({ page }).analyze()).violations.map((v) => [
        v.id,
        v.nodes[0].target,
      ]),
      [],
    );
  await shot("guest");
  await axe();
  await tap("enter");
  await shot("desk");
  await axe();
  const storage = await page.evaluate(() =>
    JSON.stringify([localStorage, sessionStorage]),
  );
  const qty = page.locator("#qty");
  await page.getByRole("button", { name: "Increase quantity" }).press("Enter");
  assert.equal(await page.locator("#total").textContent(), "RM 1,200");
  await page.getByRole("button", { name: "Decrease quantity" }).press("Space");
  assert.equal(await page.locator("#total").textContent(), "RM 1,152");
  await qty.fill("1");
  assert.ok(await page.locator("#decrease").isDisabled());
  await qty.fill("500");
  assert.ok(await page.locator("#increase").isDisabled());
  await tap("reset");
  assert.equal(await qty.inputValue(), "24");
  await tap("restore");
  assert.equal(await qty.inputValue(), "500");
  await page.locator("#orders button").last().click();
  await tap("packed");
  await tap("reset");
  await tap("restore");
  assert.ok(await page.locator("#packed").isChecked());
  assert.ok(await page.locator("#advance").isEnabled());
  await tap("reset");
  await tap("increase");
  assert.ok(await page.locator("#restore").isHidden());
  await tap("decrease");
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 864 });
    await fit();
    if (width === 390) await shot("desk-phone");
    for (const value of ["0", "501", "1.5", ""]) {
      await page.locator("#qty").fill(value);
      assert.ok(await page.locator("#advance").isDisabled());
      assert.ok(await page.locator("#increase").isDisabled());
      assert.ok(await page.locator("#decrease").isDisabled());
    }
    await page.locator("#qty").fill("25");
    assert.equal(await page.locator("#total").textContent(), "RM 1,200");
    await tap("advance");
    await fit();
    await tap("undo");
    assert.equal(await page.locator("#qty").inputValue(), "25");
    await tap("advance");
    await tap("advance");
    await fit();
    assert.ok(await page.locator("#advance").isDisabled());
    await tap("packed");
    await tap("advance");
    await tap("advance");
    await tap("next");
    assert.match(await page.locator("#detail h2").textContent(), /Olive Lane/);
    await tap("reset");
    await tap("restore");
    assert.match(await page.locator("#detail h2").textContent(), /Olive Lane/);
    assert.equal(await page.locator("#count").textContent(), "1 of 3 complete");
    await tap("reset");
  }
  await page.locator("#orders button").last().click();
  await tap("packed");
  await tap("advance");
  await tap("advance");
  await tap("reset");
  await tap("exit");
  await tap("enter");
  assert.ok(await page.locator("#restore").isHidden());
  assert.equal(await page.locator("#count").textContent(), "0 of 3 complete");
  assert.equal(
    await page.evaluate(() => JSON.stringify([localStorage, sessionStorage])),
    storage,
  );
  assert.deepEqual(errors, []);
  assert.deepEqual(
    requests.filter(
      ([url, method]) =>
        method !== "GET" ||
        !url.startsWith(origin + "/") ||
        /\/api\/|\/staff\//.test(url),
    ),
    [],
  );
  console.log(
    "Public case study, demo actions, order validation, reset, mobile widths, accessibility and isolation passed.",
  );
} finally {
  await browser?.close();
  server.kill();
}
