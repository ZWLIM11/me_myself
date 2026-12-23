import { createRequire } from "node:module";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import { once } from "node:events";
import assert from "node:assert/strict";
const require = createRequire(
  resolve(process.env.WILL_TEST_ROOT || ".", "package.json"),
);
const { chromium, webkit } = require("playwright");
const origin = "http://127.0.0.1:4653";
const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: "4653" },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await once(server.stdout, "data");
  const useWebKit = process.env.WILL_BROWSER === "webkit";
  browser = useWebKit
    ? await webkit.launch()
    : await chromium.launch({
        channel: process.env.WILL_BROWSER === "edge" ? "msedge" : "chrome",
      });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(origin + "/")
      ? route.continue()
      : route.abort(),
  );
  const tap = (selector) => page.locator(selector).first().tap();
  const nav = page.locator("#main-navigation");
  const toggle = page.locator(".menu-toggle");
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      page.url(),
    );
  await page.goto(origin + "/#home");
  await page.evaluate(() => {
    const animate = Element.prototype.animate;
    window.entries = [];
    Element.prototype.animate = function (...args) {
      if (
        this.id === "main-navigation" ||
        this.id === "project-grid" ||
        this.id === "photo-gallery" ||
        this.classList.contains("page")
      )
        window.entries.push([this.id, args[1].duration]);
      return animate.apply(this, args);
    };
  });
  await toggle.tap();
  await tap('#main-navigation a[href="#projects"]');
  await page.locator("#projects.active").waitFor();
  assert.equal(await nav.isVisible(), false);
  await tap('[data-filter="web"]');
  await tap('[data-filter="ai"]');
  assert.deepEqual(await page.evaluate(() => window.entries), [
    ["main-navigation", 150],
    ["projects", 150],
    ["project-grid", 150],
    ["project-grid", 150],
  ]);
  assert.equal(
    await page
      .locator('.filter[aria-pressed="true"][data-filter="ai"]')
      .count(),
    1,
  );
  await tap(".project-results button");
  assert.equal(await page.locator("#project-grid .project-card").count(), 4);
  await toggle.tap();
  await tap('#main-navigation a[href="#projects"]');
  // Touch on WebKit can leave focus on the document. Keyboard activation
  // must always return focus to the toggle when the same page is selected.
  assert.equal(await toggle.getAttribute("aria-expanded"), "false");
  assert.equal(await nav.locator(":focus").count(), 0);
  if (!useWebKit)
    assert.equal(
      await toggle.evaluate((el) => el === document.activeElement),
      true,
    );
  await toggle.press("Enter");
  await page.locator('#main-navigation a[href="#projects"]').press("Enter");
  assert.equal(
    await toggle.evaluate((el) => el === document.activeElement),
    true,
  );
  await tap('.page-sequence a[href="#photography"]');
  await tap("#photo-filters button:nth-child(2)");
  assert.deepEqual(await page.evaluate(() => window.entries.at(-1)), [
    "photo-gallery",
    150,
  ]);
  await page.goBack();
  await page.locator("#projects.active").waitFor();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => {
    window.entries = [];
  });
  await tap('.page-sequence a[href="#photography"]');
  await page.locator("#photography.active").waitFor();
  await page.goBack();
  await page.locator("#projects.active").waitFor();
  await toggle.tap();
  await page.keyboard.press("Escape");
  assert.equal(await nav.isVisible(), false);
  assert.deepEqual(await page.evaluate(() => window.entries), []);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await tap("#motion-toggle");
  await toggle.tap();
  await tap('#main-navigation a[href="#about"]');
  assert.deepEqual(await page.evaluate(() => window.entries), []);
  for (const width of [320, 390, 600, 760]) {
    await page.setViewportSize({ width, height: width === 320 ? 500 : 844 });
    for (const id of [
      "about",
      "projects",
      "photography",
      "contact",
      "living-room",
      "books",
    ]) {
      await page.goto(origin + "/#" + id);
      await page.locator("#" + id + ".active").waitFor();
      await fit();
      assert.ok(
        await page
          .locator(".page-sequence a:visible")
          .evaluateAll(
            (links) =>
              links.length > 0 &&
              links.every(
                (el) =>
                  el.getBoundingClientRect().height >= 44 &&
                  el.scrollWidth <= el.clientWidth + 1,
              ),
          ),
        id + " " + width,
      );
      if (id === "projects")
        assert.ok((await page.locator("#project-grid").boundingBox()).y < 560);
    }
    await toggle.tap();
    await tap(".explore-menu summary");
    await tap('.explore-menu a[href="#photography"]');
    await page.locator("#photography.active").waitFor();
    await fit();
    assert.ok(
      await page
        .locator("#photo-filters button")
        .evaluateAll(
          (buttons) =>
            buttons.length > 0 && buttons.every((b) => b.offsetHeight >= 44),
        ),
    );
  }
  // Room destinations, project anchors and saved items must work directly on touch.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin + "/#living-room");
  for (const id of ["books", "board-games", "steam", "living-room"]) {
    await tap('.page.active .room-map a[href="#' + id + '"]');
    await page.locator("#" + id + ".active").waitFor();
    assert.equal(
      await page.locator(".page.active .room-map [aria-current]").count(),
      1,
    );
    await fit();
  }
  await page.goto(origin + "/explore/");
  await tap('[data-interest="cy-uniform"]');
  assert.equal(await page.locator(".explore-card").count(), 1);
  await tap(".save-project");
  await tap('[data-interest="saved"]');
  await page.reload();
  await tap('[data-interest="saved"]');
  assert.equal(
    await page.locator(".save-project").getAttribute("aria-pressed"),
    "true",
  );
  await tap(".save-project");
  assert.equal(await page.locator(".explore-card").count(), 0);
  assert.equal(await page.locator('[data-interest="saved"]:focus').count(), 1);
  for (const id of ["interview", "ripple", "cy-uniform", "makan-mana"]) {
    await page.goto(origin + "/projects/" + id + "/");
    await tap('.case-jump a[href="#overview"]');
    assert.ok(page.url().endsWith("#overview"));
    await fit();
    assert.ok(
      await page
        .locator(".case-jump a")
        .evaluateAll(
          (links) =>
            links.length > 1 && links.every((l) => l.offsetHeight >= 44),
        ),
    );
  }
  await page.goto(origin + "/#board-games");
  await tap(".game-box");
  await page.locator("#shelf-dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("#shelf-dialog").waitFor({ state: "hidden" });
  await tap("#motion-toggle");
  await tap(".game-box");
  await page.locator("#shelf-dialog[open]").waitFor();
  await page.keyboard.press("Escape");
  await page.locator("#shelf-dialog").waitFor({ state: "hidden" });
  assert.deepEqual(errors, []);
  console.log(
    "Touch menus, filters, keyboard focus, history, reduced motion and mobile layouts passed.",
  );
} finally {
  await browser?.close();
  server.kill();
}
