// Optional Chrome checks. Resolve Playwright from this repository or a companion checkout.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { once } from "node:events";
import { themes } from "../dist/will/v1.mjs";
const require = createRequire(
  resolve(process.env.WILL_TEST_ROOT || ".", "package.json"),
);
const { chromium } = require("playwright");
const origin = "http://127.0.0.1:4593";
const server = spawn(process.execPath, ["scripts/serve.mjs"], {
  env: { ...process.env, PORT: "4593" },
  stdio: ["ignore", "pipe", "inherit"],
});
let browser;
try {
  await once(server.stdout, "data");
  browser = await chromium.launch({ channel: "chrome" });
  const errors = [];
  const page = await browser.newPage({
    reducedMotion: "reduce",
    colorScheme: "dark",
  });
  page.setDefaultTimeout(4500);
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/*", (route) =>
    route
      .request()
      .url()
      .startsWith(origin + "/")
      ? route.continue()
      : route.abort(),
  );
  const click = (selector) => page.locator(selector).first().click();
  const shown = (selector) =>
    page.locator(selector).first().waitFor({ state: "visible" });
  const esc = () => page.keyboard.press("Escape");
  const visit = async (id) => {
    await page.goto(origin + "/#" + id);
    await shown("#" + id + ".active");
  };
  const dialog = async (button, id) => {
    await click(button);
    await shown("#" + id + "[open]");
    await esc();
    await page.locator("#" + id).waitFor({ state: "hidden" });
  };
  const fit = async (label) =>
    assert.ok(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          [
            ...document.querySelectorAll(
              ".will-tools button,.will-mark,.menu-toggle",
            ),
          ].every((e) => e.getBoundingClientRect().right <= innerWidth + 1),
      ),
      label,
    );
  await visit("home");
  assert.equal(await page.locator("html").getAttribute("data-will"), "Ivory");
  await page.evaluate(() => localStorage.setItem("portfolio-theme", "light"));
  await page.reload();
  assert.equal(await page.locator("html").getAttribute("data-will"), "Ivory");
  await page.goto(origin + "/?will-theme=invalid#books");
  await shown("#books.active");
  assert.equal(await page.locator("html").getAttribute("data-will"), "Ivory");

  // Check actual occupied space, including the wide, short viewport that clipped both links.
  await visit("home");
  for (const [width, height] of [
    [320, 620],
    [390, 844],
    [600, 800],
    [700, 680],
    [701, 700],
    [820, 700],
    [1024, 768],
    [1280, 580],
    [1440, 900],
    [1536, 714],
    [1707, 793],
    [1920, 890],
    [2560, 1189],
  ]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => document.fonts.ready);
    const bounds = await page.evaluate(() => {
      const box = (s) => document.querySelector(s).getBoundingClientRect();
      const identity = box(".identity-panel"),
        system = box(".system-panel");
      const heading = box("#identity-title"),
        photo = box(".identity-print"),
        caption = box(".identity-panel .folio-caption");
      const actions = box(".identity-panel .folio-link"),
        education = box(".folio-education");
      const links = [...document.querySelectorAll(".folio-panel a")];
      return {
        above: box(".header").bottom <= box(".folio-label").top,
        layout:
          innerWidth <= 760
            ? identity.bottom < system.top
            : identity.right < system.left && identity.bottom === system.bottom,
        line:
          heading.height <
          1.5 *
            parseFloat(
              getComputedStyle(document.querySelector("#identity-title"))
                .fontSize,
            ),
        order:
          box(".folio-label").bottom + 10 <= heading.top &&
          heading.bottom + 10 <= photo.top &&
          photo.bottom < caption.top &&
          caption.bottom <= actions.top &&
          actions.bottom + 16 <= education.top,
        tiles:
          box(".system-panel h2").bottom + 10 <= box(".folio-grid").top &&
          box(".folio-grid").bottom < box(".system-panel .folio-caption").top,
        visible:
          education.bottom <= identity.bottom && system.right <= innerWidth,
        links:
          links.length === 8 &&
          links.every((a) => {
            const r = a.getBoundingClientRect(),
              panel = a.closest(".folio-panel").getBoundingClientRect();
            return (
              r.height >= 44 &&
              r.bottom <= panel.bottom &&
              r.right <= panel.right &&
              r.left >= panel.left &&
              a.scrollWidth <= a.clientWidth + 1
            );
          }),
      };
    });
    for (const [key, value] of Object.entries(bounds))
      assert.ok(value, width + "x" + height + " " + key);
  }
  console.log("13 portfolio layout checks passed");
  // Rapid navigation updates the route now, even while a previous page fades.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const rapid = await page.evaluate(() => {
    const pages = [];
    for (const href of ["#about", "#projects", "#books", "#steam"]) {
      document.querySelector('.folio-panel a[href="' + href + '"]').click();
      pages.push(document.querySelector(".page.active").id);
    }
    return {
      pages,
      animations: document
        .querySelector("#steam")
        .getAnimations()
        .map((a) => a.effect.getTiming().duration),
    };
  });
  assert.deepEqual(rapid, {
    pages: ["about", "projects", "books", "steam"],
    animations: [150],
  });
  await page.goBack();
  await shown("#books.active");
  await page.goForward();
  await shown("#steam.active");
  await page.waitForFunction(
    () => document.querySelector(".page.active").getAnimations().length === 0,
    null,
    { timeout: 1500 },
  );
  assert.equal(
    await page.evaluate(
      () => document.querySelector(".page.active").getAnimations().length,
    ),
    0,
  );
  assert.equal(
    await page
      .locator(
        "#page-curtain,.travel-overlay,.skip-transition,.transition-speed",
      )
      .count(),
    0,
  );
  await click(".menu-toggle");
  await click('.header nav.open a[href="#home"]');
  await shown("#home.active");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click(".identity-panel .folio-link");
  await shown("#about.active");
  assert.equal(
    await page.evaluate(
      () => document.querySelector("#about").getAnimations().length,
    ),
    0,
  );
  await visit("home");

  for (const width of [320, 390, 820, 1440]) {
    await page.setViewportSize({ width, height: 880 });
    for (const theme of themes) {
      await page.goto(origin + "/?will-theme=" + theme + "#home");
      await shown(".will-mark");
      assert.equal(await page.locator("html").getAttribute("data-will"), theme);
      assert.equal(page.url(), origin + "/#home");
      assert.equal(
        await page.locator(".will-mark").first().getAttribute("href"),
        "https://will-os.limziwei2004.workers.dev/" + theme.toLowerCase(),
      );
      assert.equal(
        await page.locator("#open-system").getAttribute("href"),
        await page.locator(".will-mark").getAttribute("href"),
      );
      await click("[popovertarget=will-themes]");
      await shown("#will-themes [aria-pressed=true]");
      await click("#will-themes [data-choice=" + theme + "]");
      await fit(width + " " + theme);
    }
    await page.emulateMedia({ colorScheme: "light" });
    await page.waitForSelector("html[data-theme=light]");
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForSelector("html[data-theme=dark]");
    await page.locator("[popovertarget=will-apps]").press("Enter");
    await click('#will-apps a[href="#books"]');
    await shown("#books.active");
    await click(".menu-toggle");
    await shown(".header nav.open");
    await esc();
    assert.equal(await page.locator(".menu-toggle:focus").count(), 1);
    await click(".menu-toggle");
    await click(".explore-menu summary");
    await click('.explore-menu a[href="#photography"]');
    await shown("#photography.active");
    assert.equal(await page.locator(".header nav.open").count(), 0);
    for (const id of [
      "about",
      "projects",
      "photography",
      "beyond",
      "playground",
      "living-room",
      "board-games",
      "books",
      "steam",
      "contact",
      "home",
    ]) {
      await visit(id);
      await fit(width + " " + id);
    }
    for (const path of [
      "projects/ripple/",
      "projects/interview/",
      "projects/makan-mana/",
      "projects/cy-uniform/",
      "explore/",
      "404.html",
    ]) {
      await page.goto(origin + "/" + path);
      await shown(".will-mark");
      await shown("h1");
      await fit(width + " " + path);
      await click("[popovertarget=will-apps]");
      await shown("#will-apps");
      await esc();
      if (path.startsWith("projects")) await shown(".case-next");
    }
    console.log("Theme, page and route checks passed", width);
  }
  await visit("home");
  await dialog(".resume-button", "info-dialog");
  await dialog(".curiosity-trigger", "curiosity-dialog");
  await dialog(".byte-context-launch", "byte-chat");
  await visit("projects");

  for (const project of ["ripple", "interview", "makan-mana", "cy-uniform"]) {
    const toggle = '[aria-controls="demo-' + project + '"]';
    await click(toggle);
    await shown("#demo-" + project);
    await click(toggle);
    await dialog('[data-project="' + project + '"]', "project-dialog");
  }
  await click('.filter[data-filter="web"]');
  assert.equal(await page.locator("#project-grid .project-card").count(), 3);
  await click('.filter[data-filter="all"]');
  assert.equal(await page.locator("#project-grid .project-card").count(), 4);
  await visit("beyond");
  await click(".sport-play");
  await shown(".sport-feedback");

  await visit("playground");
  await click("#cluster-step");
  assert.match(
    await page.locator(".cluster-summary").innerText(),
    /step|settled/i,
  );
  await click("#cluster-new");
  await click("#cluster-reset");
  await click(".reaction-pad");
  await click(".reaction-pad");
  await click("#reaction-reset");
  await visit("living-room");
  await click('.room-doors a[href="#books"]');
  await shown("#books.active");
  await click('[data-view="compact"]');
  await page.fill("#book-search", "Sherlock");
  await click(".reading-book:visible");
  await shown(".reading-summary[open]");
  await esc();
  await visit("steam");
  await dialog("#steam-collection a.depth-surface", "video-game-dialog");
  await visit("board-games");
  for (let i = 0; i < 5; i++) {
    await page.locator(".game-box").nth(i).click();
    await shown("#shelf-dialog[open]");
    assert.match(
      await page.locator("#shelf-dialog a").first().getAttribute("href"),
      /^https:\/\//,
    );
    await esc();
  }
  await visit("contact");
  assert.ok(await page.locator('a[href^="mailto:"]').count());
  // Route only the public feed in this test browser. Never send test photos to Cloudflare.
  const gallery = "https://will-os.limziwei2004.workers.dev/api/gallery/public";
  const sample = ["City", "Food"].map((category, i) => ({
    id: String(i).repeat(32),
    category,
    title: "Title <b>" + i + "</b>",
    caption: "Test <i>caption</i>",
    alt: "Sample " + i,
  }));
  let feed = sample;
  let requests = 0;
  await page.route(gallery + "**", async (route) => {
    const req = route.request();
    assert.equal(req.headers()["cookie"], undefined);
    if (req.url() === gallery) {
      requests++;
      if (feed === null) return route.abort();
      return route.fulfill({
        json: feed,
        headers: { "Access-Control-Allow-Origin": origin },
      });
    }
    return route.fulfill({
      path: "dist/assets/food.jpg",
      contentType: "image/jpeg",
    });
  });
  await page.goto(origin + "/?gallery=fixture#home");
  await shown("#home.active");
  assert.equal(requests, 0);
  await page.goto(origin + "/?gallery=fixture#photography");
  await shown(".gallery-feature [data-photo]");
  assert.equal(await page.locator(".album-card").count(), 2);
  assert.equal(await page.locator(".gallery-thumb").count(), 2);
  assert.equal(await page.locator(".photo-caption b").count(), 0);
  assert.equal(
    await page.locator(".gallery-feature img").getAttribute("alt"),
    "Sample 0",
  );
  await click(".gallery-feature [data-photo]");
  await shown("#photo-lightbox[open]");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector('#photo-lightbox img[alt="Sample 1"]');
  await esc();
  await click('[data-album="everyday"]');
  assert.equal(await page.locator(".gallery-thumb").count(), 1);
  await click('[data-album=""]');
  feed = null;
  await page.goto(origin + "/?gallery=fixture#about");
  await shown("#about.active");
  await page.goto(origin + "/?gallery=fixture#photography");
  await shown('#photography [role="status"] button');
  feed = [];
  await click('#photography [role="status"] button');
  await shown(".photo-reserved");
  await page.goto(origin + "/?gallery=fixture#about");
  await shown("#about.active");
  await page.goto(origin + "/?gallery=fixture#photography");
  await shown(".photo-reserved");
  assert.equal(await page.locator(".album-card").count(), 0);
  console.log(
    "Published feed, albums, safe captions, lightbox and removal passed",
  );
  // The portfolio has five empty photo slots. Exercise its viewer with existing local photos in this test tab only.
  await page.route("**/collections-content.js*", async (r) => {
    const response = await r.fetch();
    await r.fulfill({
      response,
      body:
        (await response.text()) +
        "\nwindow.PORTFOLIO.photography[0].src='/assets/food.jpg';window.PORTFOLIO.photography[1].src='/assets/servers.jpg';",
    });
  });
  await page.goto(origin + "/?viewer=fixture#photography");
  await click(".gallery-feature [data-photo]");
  await shown("#photo-lightbox[open]");
  await page.keyboard.press("ArrowRight");
  await page.waitForSelector('#photo-lightbox img[src$="servers.jpg"]');
  await esc();
  await click("#photo-filters button:nth-child(2)");
  assert.deepEqual(errors, []);
  console.log(
    "Dialogs, guide, rooms, games, gallery, contact and project interactions passed.",
  );
} finally {
  await browser?.close();
  server.kill();
}
