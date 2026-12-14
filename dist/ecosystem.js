import { themes, destinations, osPath, systemHome } from "./will/v1.mjs";
document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const host = document.querySelector(
    ".header,.case-header,.explore-tools,header",
  );
  const logo = host.querySelector(".logo") || document.createElement("a");
  logo.className = "will-mark";
  logo.textContent = "WILL.";
  logo.setAttribute("aria-label", "WILL OS home");
  if (!logo.isConnected) host.prepend(logo);
  const tools = document.createElement("div");
  tools.className = "will-tools";
  const utilities = host.querySelector(".header-utilities") || host;
  utilities.append(tools);
  function panel(name, label, icon) {
    const toggle = document.createElement("button");
    toggle.className = "will-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-label", label);
    const container = document.createElement("div");
    container.id = "will-" + name;
    container.className = "will-panel";
    container.setAttribute("popover", "auto");
    const title = document.createElement("span");
    title.className = "will-label";
    title.textContent = name === "apps" ? "Applications" : "Appearance";
    container.append(title);
    document.body.append(container);
    toggle.setAttribute("popovertarget", container.id);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const shape = document.createElementNS(svg.namespaceURI, "path");
    shape.setAttribute("d", icon);
    svg.append(shape);
    toggle.append(svg);
    if (name === "apps") {
      const text = document.createElement("span");
      text.className = "will-name";
      text.textContent = "Me-Myself";
      toggle.append(text);
    }
    tools.append(toggle);
    container.addEventListener("click", (event) => {
      if (event.target.closest("button,a")) container.hidePopover();
    });
    return container;
  }
  const apps = panel(
    "apps",
    "Switch application · Me-Myself",
    "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  );
  const appearance = panel(
    "themes",
    "Choose theme",
    "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 2v20",
  );
  const footer = document.createElement(
    document.querySelector("body > footer") ? "div" : "footer",
  );
  footer.className = "will-footer";
  if (footer.tagName === "DIV") {
    footer.setAttribute("role", "navigation");
    footer.setAttribute("aria-label", "WILL OS ecosystem");
  }
  const back = document.createElement("a");
  back.textContent = "Part of the WILL OS ecosystem.";
  const tagline = document.createElement("span");
  tagline.textContent = "My World. Redefined.";
  footer.append(back, tagline);
  (
    document.querySelector(".chapter-controls,.case-footer") ||
    document.querySelector("main")
  ).after(footer);
  for (const [label, route] of destinations) {
    const a = document.createElement("a");
    a.textContent = label;
    if (route === "/app") a.href = systemHome + "/app";
    else if (route !== "/")
      a.setAttribute(
        "href",
        (document.querySelector("#home") ? "" : "/") + route,
      );
    apps.append(a);
  }
  for (const theme of themes) {
    const b = document.createElement("button");
    b.type = "button";
    const swatch = document.createElement("span");
    swatch.className = "will-swatch";
    swatch.dataset.choice = theme;
    b.append(swatch, theme);
    b.addEventListener("click", () => window.setWillAppearance(theme));
    appearance.append(b);
  }
  function refresh() {
    const choice = root.dataset.will;
    const home = systemHome + osPath("/", choice);
    const systemLink = document.getElementById("open-system");
    if (systemLink) systemLink.href = home;
    back.href = logo.href = apps.querySelector("a").href = home;
    for (const b of appearance.querySelectorAll("button"))
      b.setAttribute("aria-pressed", String(b.textContent === choice));
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        getComputedStyle(root).getPropertyValue("--bg").trim(),
      );
  }
  window.addEventListener("will:appearance", refresh);
  refresh();
});
