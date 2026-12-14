// Only fetch the public catalogue when visitors open Photography.
(() => {
  const page = document.getElementById("photography");
  const endpoint =
    "https://will-os.limziwei2004.workers.dev/api/gallery/public";
  const data = window.PORTFOLIO;
  const original = data.photography;
  const notice = document.createElement("div");
  notice.setAttribute("role", "status");
  document.getElementById("photo-filters").before(notice);
  const categories = new Set(original.map((p) => p.category));
  let loading = false,
    previous = "[]";
  function decode(p) {
    if (
      !/^[a-f0-9]{32}$/.test(p.id) ||
      !categories.has(p.category) ||
      ![p.title, p.alt, p.caption].every((v) => typeof v === "string")
    )
      throw Error();
    const src = endpoint + "/" + p.id;
    return {
      id: p.id,
      title: p.title,
      category: p.category,
      alt: p.alt,
      caption: p.caption,
      src,
      thumb: src + "/thumb",
    };
  }
  async function refresh() {
    if (page.hidden || loading) return;
    loading = true;
    notice.textContent = "Loading photographs…";
    try {
      const r = await fetch(endpoint, {
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        redirect: "error",
        signal: AbortSignal.timeout(10000),
      });
      if (!r.ok) throw Error();
      const photos = (await r.json()).map(decode);
      const key = JSON.stringify(photos);
      if (key !== previous) {
        data.photography = photos.length ? photos : original;
        document.dispatchEvent(new Event("portfolio:photos"));
        previous = key;
      }
      notice.replaceChildren();
    } catch {
      const retry = document.createElement("button");
      retry.type = "button";
      retry.textContent = "Try again";
      retry.onclick = refresh;
      notice.replaceChildren("Couldn’t refresh the gallery. ", retry);
    } finally {
      loading = false;
    }
  }
  new MutationObserver(refresh).observe(page, {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) refresh();
  });
  refresh();
})();
