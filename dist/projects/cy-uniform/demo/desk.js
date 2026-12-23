// Only fictional fixtures and in-memory changes. No shared staff session.
(() => {
  const get = (id) => document.getElementById(id);
  const rm = (amount) => "RM " + amount.toLocaleString("en-MY");
  const fixtures = [
    {
      name: "Fern & Fig",
      product: "Cross-back aprons",
      mark: "F&F",
      units: 24,
      price: 42,
      stage: 0,
    },
    {
      name: "Olive Lane",
      product: "Chef jackets",
      mark: "OL",
      units: 16,
      price: 78,
      stage: 1,
    },
    {
      name: "Dawn Coffee",
      product: "Service shirts",
      mark: "DC",
      units: 36,
      price: 48,
      stage: 2,
    },
  ];
  const steps = ["Quote", "Artwork", "Production", "Dispatch", "Complete"];
  const actions = [
    "Issue sample quote",
    "Approve sample proof",
    "Mark batch ready",
    "Dispatch sample order",
  ];
  const instructions = [
    "Adjust the quantity to see the revised total. The simulated buyer accepts your quote immediately.",
    "Compare the monogram on the proof with the requested initials. The approval here simulates the buyer’s decision.",
    "Check the batch against the approved order before packing.",
    "The batch is packed and ready for collection. Dispatch closes this sample order.",
    "This sample order has been dispatched. Choose another order or reset the demo.",
  ];
  let orders = [],
    selection = 0;
  let snapshot = null;
  function clearReset() {
    snapshot = null;
    get("restore").hidden = true;
    get("reset").hidden = false;
  }
  function stepper(units) {
    return `<span class="stepper">
      <button type="button" id="decrease" aria-label="Decrease quantity" aria-controls="qty">−</button>
      <input id="qty" inputmode="numeric" type="number" min="1" max="500" step="1" required value="${units}">
      <button type="button" id="increase" aria-label="Increase quantity" aria-controls="qty">+</button>
    </span>`;
  }
  const total = (o) => o.units * (o.price + 6);
  function render() {
    const o = orders[selection];
    const done = orders.filter((item) => item.stage === 4).length;
    get("count").textContent = done + " of 3 complete";
    get("orders").replaceChildren(
      ...orders.map((item, i) => {
        const button = document.createElement("button");
        button.setAttribute("aria-pressed", String(i === selection));
        button.innerHTML =
          "<small>CY / 0" +
          (i + 1) +
          " · " +
          steps[item.stage] +
          "</small><strong>" +
          item.name +
          "</strong><span>" +
          item.product +
          "</span>";
        button.onclick = () => {
          selection = i;
          render();
          focusDetail();
        };
        return button;
      }),
    );
    get("detail").innerHTML = `
    <small>CY / 0${selection + 1} · ${o.product}</small>
    <h2 tabindex="-1">${o.name}</h2>
    <span class="progress-label">Step ${o.stage + 1} of 5 · ${steps[o.stage]}</span>
    <ol>${steps.map((label, i) => "<li " + (i === o.stage ? 'aria-current="step"' : i < o.stage ? 'class="past"' : "") + ">" + label + "</li>").join("")}</ol>
    <p>${instructions[o.stage]}</p>
    <dl><div><dt>Garment + embroidery</dt><dd>${rm(o.price)} + RM 6 each</dd></div>
    <div><dt>${o.stage === 0 ? '<label for="qty">Quantity</label>' : "Quantity"}</dt><dd>${o.stage === 0 ? stepper(o.units) : o.units}</dd></div>
    <div><dt>Order total</dt><dd id="total" aria-live="polite">${rm(total(o))}</dd></div></dl>
    ${o.stage === 1 ? '<div class="proof"><b>' + o.mark + "</b><div>Requested initials · " + o.mark + "<br>Gold thread on navy</div></div>" : ""}
    ${o.stage === 2 ? '<label class="check"><input id="packed" type="checkbox"> I checked all ' + o.units + " items and the " + o.mark + " embroidery.</label>" : ""}
    <div class="tools">
    ${o.stage < 4 ? '<button class="action" id="advance">' + actions[o.stage] + ' <span aria-hidden="true">→</span></button>' : done < 3 ? '<button class="action" id="next">Next open order <span aria-hidden="true">→</span></button>' : ""}
    ${o.stage > 0 ? '<button id="undo"><span aria-hidden="true">↶</span> Undo last step</button>' : ""}
    </div>`;
    get("notice").textContent = "";
    const qty = get("qty"),
      packed = get("packed"),
      advance = get("advance");
    if (qty) {
      const minus = get("decrease"),
        plus = get("increase");
      const update = () => {
        const valid = qty.validity.valid;
        if (valid) o.units = qty.valueAsNumber;
        get("total").textContent = valid
          ? rm(total(o))
          : "Choose 1–500 whole items";
        advance.disabled = !valid;
        qty.setAttribute("aria-invalid", String(!valid));
        minus.disabled = !valid || o.units <= 1;
        plus.disabled = !valid || o.units >= 500;
      };
      qty.oninput = () => {
        clearReset();
        update();
      };
      for (const button of [minus, plus]) {
        button.onclick = () => {
          if (!qty.validity.valid) return;
          if (button === minus) qty.stepDown();
          else qty.stepUp();
          clearReset();
          update();
          if (button.disabled) qty.focus();
        };
      }
      update();
    }
    if (packed) {
      advance.disabled = true;
      packed.onchange = () => {
        clearReset();
        advance.disabled = !packed.checked;
      };
    }
    const change = (delta) => {
      clearReset();
      o.stage += delta;
      render();
      focusDetail();
      get("notice").textContent =
        o.name +
        " · " +
        steps[o.stage] +
        ". " +
        (o.stage === 4 ? "Sample order complete." : "");
    };
    if (advance) advance.onclick = () => change(1);
    if (get("undo")) get("undo").onclick = () => change(-1);
    if (get("next"))
      get("next").onclick = () => {
        selection = orders.findIndex((item) => item.stage < 4);
        render();
        focusDetail();
      };
  }
  function focusDetail() {
    get("detail").querySelector("h2").focus();
  }
  function start() {
    orders = fixtures.map((item) => ({ ...item }));
    selection = 0;
    get("welcome").hidden = true;
    get("desk").hidden = false;
    render();
    get("desk").querySelector("h1").focus();
  }
  function exit() {
    clearReset();
    orders = [];
    get("orders").replaceChildren();
    get("detail").replaceChildren();
    get("notice").textContent = "";
    get("desk").hidden = true;
    get("welcome").hidden = false;
  }
  get("enter").onclick = start;
  get("reset").onclick = () => {
    snapshot = { orders, selection, checked: get("packed")?.checked };
    start();
    get("reset").hidden = true;
    get("restore").hidden = false;
    get("restore").focus();
    get("notice").textContent =
      "Demo reset. You can undo until your next edit.";
  };
  get("restore").onclick = () => {
    if (!snapshot) return;
    const { checked } = snapshot;
    ({ orders, selection } = snapshot);
    clearReset();
    render();
    if (checked && get("packed")) {
      get("packed").checked = true;
      get("advance").disabled = false;
    }
    focusDetail();
    get("notice").textContent = "Your sample orders have been restored.";
  };
  get("exit").onclick = () => {
    exit();
    get("enter").focus();
  };
  window.addEventListener("pagehide", exit);
})();
