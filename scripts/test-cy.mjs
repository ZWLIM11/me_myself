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
  await shot("case");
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
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 864 });
    await fit();
    if (width === 390) await shot("desk-phone");
    for (const value of ["0", "501", "1.5", ""]) {
      await page.locator("#qty").fill(value);
      assert.ok(await page.locator("#advance").isDisabled());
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
  }
  await page.locator("#orders button").last().click();
  await tap("packed");
  await tap("advance");
  await tap("advance");
  await tap("exit");
  await tap("enter");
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
