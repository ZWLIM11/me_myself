// Apply before first paint. Keep the original light/dark hooks for room artwork.
(() => {
  const root = document.documentElement,
    media = matchMedia("(prefers-color-scheme: light)");
  // Standalone project and Explore pages share the portfolio motion preference.
  try {
    if (localStorage.getItem("portfolio-reduce-motion")==="true")
      document.documentElement.dataset.motion="off";
  } catch {}
  const allowed = ["Obsidian", "Ivory", "Silver", "System"];
  const url = new URL(location.href);
  let incoming = url.searchParams.get("will-theme");
  if (url.searchParams.has("will-theme")) {
    url.searchParams.delete("will-theme");
    history.replaceState(
      history.state,
      "",
      url.pathname + url.search + url.hash,
    );
  }
  let stored;
  try {
    stored = localStorage.getItem("portfolio-theme");
  } catch {}
  let choice = allowed.includes(stored)
    ? stored
    : { dark: "Obsidian", light: "Ivory", system: "System" }[stored] || "Ivory";
  function apply(value) {
    if (allowed.includes(value)) {
      choice = value;
      try {
        localStorage.setItem("portfolio-theme", choice);
      } catch {}
    }
    root.dataset.will = choice;
    root.dataset.theme =
      choice === "Ivory" ||
      choice === "Silver" ||
      (choice === "System" && media.matches)
        ? "light"
        : "dark";
    window.dispatchEvent(new Event("will:appearance"));
  }
  apply(allowed.includes(incoming) ? incoming : stored ? choice : null);
  media.addEventListener("change", () => apply());
  window.addEventListener("storage", (e) => {
    if (e.key === "portfolio-theme" && allowed.includes(e.newValue)) {
      choice = e.newValue;
      apply();
    }
  });
  window.setWillAppearance = apply;
})();
