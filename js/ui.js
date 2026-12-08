/* ==========================================================================
   KINETIC — Dynamic UI Renderers, Modals, Bag Drawer & Checkout
   ========================================================================== */

import { PRODUCTS, ENGINEERING_LAYERS, STORES, SIZE_GUIDE, COPY } from "./data.js";
import { store } from "./store.js";

const $ = (sel, root = document) => root.querySelector(sel);

export function t(key) {
  return COPY[store.state.lang]?.[key] ?? COPY.en[key] ?? key;
}

export function showToast(message) {
  const region = $("#toast-region");
  if (!region) return;
  const el = document.createElement("div");
  el.className = "toast";
  el.setAttribute("role", "status");
  el.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
    <span>${message}</span>
  `;
  region.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(6px)";
    el.style.transition = "opacity 220ms ease, transform 220ms ease";
    setTimeout(() => el.remove(), 240);
  }, 2400);
}

export function renderStaticTranslations() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (key) el.textContent = t(key);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    if (key) el.setAttribute("placeholder", t(key));
  });
  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.lang === store.state.lang ? "true" : "false");
  });
}

export function renderHeroColorways() {
  const flagship = PRODUCTS[0];
  const bar = $("#hero-colorway-bar");
  const img = $("#hero-product-image");
  const label = $("#hero-colorway-name");
  if (!bar || !img) return;

  const active = flagship.colorways.find((c) => c.id === store.state.heroColorway) || flagship.colorways[0];

  bar.innerHTML = flagship.colorways
    .map(
      (cw) => `
      <button type="button" class="colorway-pill ${cw.id === active.id ? "active" : ""}" data-hero-colorway="${cw.id}" aria-pressed="${cw.id === active.id}">
        <span class="swatch" style="background:${cw.swatch}"></span>
        <span>${cw.name}</span>
      </button>
    `
    )
    .join("");

  if (label) label.textContent = active.name;

  if (img.getAttribute("src") !== active.image) {
    img.classList.add("switching");
    setTimeout(() => {
      img.setAttribute("src", active.image);
      img.setAttribute("alt", `${flagship.name} — ${active.name}`);
      img.classList.remove("switching");
    }, 150);
  }
}

export function renderAnatomy() {
  const list = $("#anatomy-layers");
  const statVal = $("#anatomy-stat-val");
  const statLbl = $("#anatomy-stat-lbl");
  if (!list) return;

  const lang = store.state.lang;
  const active = ENGINEERING_LAYERS.find((l) => l.id === store.state.activeLayer) || ENGINEERING_LAYERS[1];

  list.innerHTML = ENGINEERING_LAYERS.map((layer) => {
    const isActive = layer.id === active.id;
    return `
      <button type="button" class="layer-card ${isActive ? "active" : ""}" data-layer-id="${layer.id}" aria-pressed="${isActive}">
        <div class="layer-card-top">
          <h3 class="layer-card-title">${layer.title[lang]}</h3>
          <span class="layer-card-metric mono">${layer.metric}</span>
        </div>
        <p class="layer-card-desc">${layer.description[lang]}</p>
        <div class="layer-meter" aria-hidden="true">
          <div class="layer-meter-fill" style="width:${isActive ? layer.meter : 28}%"></div>
        </div>
      </button>
    `;
  }).join("");

  if (statVal) statVal.textContent = active.statValue;
  if (statLbl) statLbl.textContent = active.statLabel[lang];

  document.querySelectorAll(".anatomy-hotspot").forEach((pin) => {
    pin.classList.toggle("active", pin.dataset.layerId === active.id);
  });
}

export function renderLineup() {
  const grid = $("#product-grid");
  const pills = document.querySelectorAll(".filter-pill");
  if (!grid) return;

  const lang = store.state.lang;
  const activeFilter = store.state.filter;

  pills.forEach((pill) => {
    const active = pill.dataset.filter === activeFilter;
    pill.classList.toggle("active", active);
    pill.setAttribute("aria-pressed", String(active));
  });

  const filtered = activeFilter === "all" ? PRODUCTS : PRODUCTS.filter((p) => p.category === activeFilter);

  grid.innerHTML = filtered
    .map((p, idx) => {
      const leadCw = p.colorways[0];
      const drift = idx % 2 === 0 ? "-16px" : "14px";
      return `
        <article class="product-card" data-quick-view="${p.id}" data-parallax style="--card-drift:${drift}" tabindex="0" role="button" aria-label="${p.name} — ${t("quickView")}">
          <div class="product-media">
            <span class="product-tag">${p.badge[lang]}</span>
            <img src="${leadCw.image}" alt="${p.name} — ${leadCw.name}" loading="lazy" />
          </div>
          <div class="product-body">
            <div class="product-top">
              <h3 class="product-name">${p.name}</h3>
              <span class="product-price mono">$${p.price}</span>
            </div>
            <p class="product-tagline">${p.tagline[lang]}</p>
            <div class="product-specs-row mono">
              <span>${p.weight}</span>
              <span>${p.drop}</span>
              <span>${p.energyReturn}</span>
            </div>
            <div class="product-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-quick-view="${p.id}">${t("quickView")}</button>
              <button type="button" class="btn btn-dark btn-sm" data-quick-add="${p.id}">${t("addToBag")}</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

export function renderCompare() {
  const container = $("#compare-grid");
  if (!container) return;

  const lang = store.state.lang;
  const slots = store.state.compareIds;

  container.innerHTML = slots
    .map((prodId, idx) => {
      const p = PRODUCTS.find((item) => item.id === prodId) || PRODUCTS[idx % PRODUCTS.length];
      const options = PRODUCTS.map(
        (opt) => `<option value="${opt.id}" ${opt.id === p.id ? "selected" : ""}>${opt.name}</option>`
      ).join("");

      return `
        <div class="compare-col">
          <select class="compare-select" data-compare-slot="${idx}" aria-label="Compare model ${idx + 1}">
            ${options}
          </select>
          <div class="compare-thumb" data-quick-view="${p.id}" tabindex="0" role="button" aria-label="${p.name} — ${t("quickView")}">
            <img src="${p.colorways[0].image}" alt="${p.name}" loading="lazy" />
          </div>
          <div class="compare-spec-list">
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specPrice")}</div>
              <div class="compare-spec-val mono">$${p.price}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specWeight")}</div>
              <div class="compare-spec-val mono">${p.weight}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specDrop")}</div>
              <div class="compare-spec-val mono">${p.drop}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specStack")}</div>
              <div class="compare-spec-val mono">${p.stack}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specPlate")}</div>
              <div class="compare-spec-val">${p.plate[lang]}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specTerrain")}</div>
              <div class="compare-spec-val">${p.terrain[lang]}</div>
            </div>
            <div class="compare-spec-row">
              <div class="compare-spec-key">${t("specReturn")}</div>
              <div class="compare-spec-val mono">${p.energyReturn}</div>
            </div>
          </div>
          <button type="button" class="btn btn-primary btn-sm btn-full" data-quick-view="${p.id}">
            ${t("quickView")}
          </button>
        </div>
      `;
    })
    .join("");
}

export function renderStores() {
  const list = $("#stores-list");
  if (!list) return;
  const lang = store.state.lang;

  list.innerHTML = STORES.map(
    (s) => `
      <article class="store-card" data-open-fitting="${s.city}" tabindex="0" role="button" aria-label="${s.city} — ${t("bookFitting")}">
        <div>
          <h3 class="store-city">${s.city}</h3>
          <p class="store-addr">${s.address}</p>
        </div>
        <div class="store-meta">
          <span>${s.service[lang]}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-open-fitting="${s.city}">${t("bookFitting")}</button>
        </div>
      </article>
    `
  ).join("");
}

export function renderBag() {
  const { itemCount, subtotal, discount, shipping, total, freeShippingThreshold } = store.getBagTotals();
  const badge = $("#bag-badge");
  if (badge) {
    badge.textContent = String(itemCount);
    badge.classList.toggle("has-items", itemCount > 0);
  }

  const body = $("#bag-drawer-body");
  const foot = $("#bag-drawer-foot");
  if (!body || !foot) return;

  if (store.state.bag.length === 0) {
    body.innerHTML = `
      <div style="text-align:center; padding:3.5rem 1rem;">
        <p style="font-size:1.1rem; font-weight:600; margin:0 0 0.5rem;">${t("emptyBag")}</p>
        <p style="font-size:0.9rem; color:var(--ink-secondary); margin:0 0 1.5rem;">${t("emptyBagSub")}</p>
        <button type="button" class="btn btn-primary" data-close-overlays data-jump="#lineup">${t("lineupTitle")}</button>
      </div>
    `;
    foot.innerHTML = "";
    return;
  }

  const remaining = Math.max(0, freeShippingThreshold - (subtotal - discount));
  const pct = Math.min(100, Math.round(((subtotal - discount) / freeShippingThreshold) * 100));

  const itemsHtml = store.state.bag
    .map(
      (item) => `
      <div class="bag-item">
        <img class="bag-item-img" src="${item.image}" alt="${item.name}" />
        <div style="display:flex; flex-direction:column; gap:0.35rem;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.5rem;">
            <div>
              <div style="font-weight:700; font-size:0.95rem;">${item.name}</div>
              <div style="font-size:0.8rem; color:var(--ink-tertiary);">${item.colorway} · EU ${item.size}</div>
            </div>
            <div class="mono" style="font-weight:600; font-size:0.95rem;">$${item.price * item.qty}</div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:0.35rem;">
            <div class="qty-control">
              <button type="button" data-qty-key="${item.key}" data-qty-delta="-1" aria-label="Decrease quantity">−</button>
              <span class="mono">${item.qty}</span>
              <button type="button" data-qty-key="${item.key}" data-qty-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <button type="button" style="font-size:0.8rem; color:var(--ink-tertiary); text-decoration:underline;" data-remove-key="${item.key}">
              ${store.state.lang === "tr" ? "Kaldır" : "Remove"}
            </button>
          </div>
        </div>
      </div>
    `
    )
    .join("");

  body.innerHTML = `
    <div class="shipping-bar">
      ${
        remaining === 0
          ? `<strong style="color:var(--status-success);">${t("freeShippingUnlocked")}</strong>`
          : `<span class="mono" style="font-weight:600;">$${remaining}</span> ${t("freeShippingAway")}`
      }
      <div class="shipping-progress"><div class="shipping-progress-fill" style="width:${pct}%"></div></div>
    </div>
    ${itemsHtml}
  `;

  foot.innerHTML = `
    <form class="promo-row" id="promo-form">
      <input type="text" class="text-input" id="promo-input" placeholder="${t("promoPlaceholder")}" value="${store.state.promoCode || ""}" aria-label="Promo code" />
      <button type="submit" class="btn btn-dark btn-sm" style="flex-shrink:0;">${t("apply")}</button>
    </form>
    <div class="summary-row"><span>${t("subtotal")}</span><span class="mono">$${subtotal}</span></div>
    ${
      discount > 0
        ? `<div class="summary-row" style="color:var(--status-success);"><span>${t("discount")} (KINETIC10)</span><span class="mono">−$${discount}</span></div>`
        : ""
    }
    <div class="summary-row"><span>${t("shippingLabel")}</span><span class="mono">${shipping === 0 ? t("free") : `$${shipping}`}</span></div>
    <div class="summary-row total"><span>${t("total")}</span><span class="mono">$${total}</span></div>
    <button type="button" class="btn btn-primary btn-full" id="open-checkout-btn">${t("checkout")}</button>
  `;
}

/* ==========================================================================
   Modal Controllers (Quick View, Search, Size Guide, Fitting, Checkout, Legal)
   ========================================================================== */

export function closeAllOverlays() {
  $("#backdrop")?.classList.remove("open");
  $("#bag-drawer")?.classList.remove("open");
  $("#app-modal")?.classList.remove("open");
  $("#mobile-nav")?.classList.remove("open");
  document.body.classList.remove("no-scroll");
}

export function openBagDrawer() {
  closeAllOverlays();
  renderBag();
  $("#backdrop")?.classList.add("open");
  $("#bag-drawer")?.classList.add("open");
  document.body.classList.add("no-scroll");
}

function openModal(title, html, small = false) {
  closeAllOverlays();
  const modal = $("#app-modal");
  const panel = $("#app-modal-panel");
  const titleEl = $("#app-modal-title");
  const bodyEl = $("#app-modal-body");
  if (!modal || !panel || !titleEl || !bodyEl) return;

  panel.classList.toggle("modal-panel-sm", small);
  titleEl.textContent = title;
  bodyEl.innerHTML = html;
  $("#backdrop")?.classList.add("open");
  modal.classList.add("open");
  document.body.classList.add("no-scroll");
}

export function openQuickView(productId) {
  const product = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  const lang = store.state.lang;
  let selectedCw = product.colorways[0];
  let selectedSize = product.sizes.includes("42") ? "42" : product.sizes[0];

  const renderInner = () => {
    const bodyEl = $("#app-modal-body");
    if (!bodyEl) return;
    bodyEl.innerHTML = `
      <div class="quickview-grid">
        <div style="background:var(--bg-plinth); border-radius:var(--radius-lg); padding:2rem; display:flex; align-items:center; justify-content:center; aspect-ratio:4/3;">
          <img src="${selectedCw.image}" alt="${product.name} — ${selectedCw.name}" style="width:100%; height:100%; object-fit:contain;" />
        </div>
        <div style="display:flex; flex-direction:column; gap:1.15rem;">
          <div>
            <div class="mono" style="font-size:0.75rem; color:var(--ink-tertiary);">${product.sku} · ${product.weight} · ${product.drop}</div>
            <h3 style="margin:0.35rem 0 0; font-size:1.65rem; letter-spacing:-0.03em;">${product.name}</h3>
            <div class="mono" style="font-size:1.15rem; font-weight:700; margin-top:0.25rem;">$${product.price}</div>
          </div>
          <p style="margin:0; font-size:0.92rem; color:var(--ink-secondary); line-height:1.55;">${product.description[lang]}</p>

          <div>
            <div style="font-size:0.8rem; font-weight:600; color:var(--ink-secondary); margin-bottom:0.5rem;">
              ${lang === "tr" ? "Renk" : "Colorway"}: <strong style="color:var(--ink-primary);">${selectedCw.name}</strong>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
              ${product.colorways
                .map(
                  (cw) => `
                <button type="button" class="colorway-pill ${cw.id === selectedCw.id ? "active" : ""}" data-qv-cw="${cw.id}">
                  <span class="swatch" style="background:${cw.swatch}"></span>
                  <span>${cw.name}</span>
                </button>
              `
                )
                .join("")}
            </div>
          </div>

          <div>
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
              <span style="font-size:0.8rem; font-weight:600; color:var(--ink-secondary);">${lang === "tr" ? "Beden (EU)" : "Size (EU)"}</span>
              <button type="button" style="font-size:0.8rem; color:var(--accent-titanium-dark); font-weight:600; text-decoration:underline;" data-open-size-guide>${t("sizeGuide")}</button>
            </div>
            <div class="size-grid">
              ${product.sizes
                .map(
                  (sz) => `
                <button type="button" class="size-pill mono ${sz === selectedSize ? "active" : ""}" data-qv-size="${sz}">${sz}</button>
              `
                )
                .join("")}
            </div>
          </div>

          <button type="button" class="btn btn-primary btn-full" id="qv-add-btn">
            ${t("addToBag")} — $${product.price} (EU ${selectedSize})
          </button>
        </div>
      </div>
    `;

    bodyEl.querySelectorAll("[data-qv-cw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedCw = product.colorways.find((c) => c.id === btn.dataset.qvCw) || selectedCw;
        renderInner();
      });
    });

    bodyEl.querySelectorAll("[data-qv-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedSize = btn.dataset.qvSize;
        renderInner();
      });
    });

    $("#qv-add-btn", bodyEl)?.addEventListener("click", () => {
      store.addToBag({
        productId: product.id,
        name: product.name,
        colorway: selectedCw.name,
        size: selectedSize,
        price: product.price,
        image: selectedCw.image
      });
      showToast(`${product.name} (EU ${selectedSize}) — ${t("addedToast")}`);
      openBagDrawer();
    });
  };

  openModal(product.name, "", false);
  renderInner();
}

export function openSearchModal() {
  const lang = store.state.lang;
  openModal(
    t("searchLabel"),
    `
      <div class="form-stack">
        <input type="search" id="search-modal-input" class="text-input" placeholder="${
          lang === "tr" ? "Model, zemin veya ağırlık ara (ör. AERO, Trail, Carbon)..." : "Search silhouettes, terrain, or specs (e.g. AERO, Trail, Carbon)..."
        }" autocomplete="off" />
        <div id="search-results" style="display:flex; flex-direction:column; gap:0.35rem;"></div>
      </div>
    `,
    true
  );

  const input = $("#search-modal-input");
  const results = $("#search-results");

  const renderResults = (query = "") => {
    const q = query.trim().toLowerCase();
    const matches = PRODUCTS.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline[lang].toLowerCase().includes(q) ||
        p.terrain[lang].toLowerCase().includes(q)
    );

    if (matches.length === 0) {
      results.innerHTML = `<p style="padding:1rem 0; color:var(--ink-tertiary); font-size:0.9rem;">${
        lang === "tr" ? "Eşleşen model bulunamadı." : "No matching silhouettes found."
      }</p>`;
      return;
    }

    results.innerHTML = matches
      .map(
        (p) => `
        <button type="button" class="search-result-btn" data-quick-view="${p.id}">
          <img src="${p.colorways[0].image}" alt="${p.name}" />
          <div style="flex:1;">
            <div style="font-weight:700; font-size:0.95rem;">${p.name}</div>
            <div style="font-size:0.8rem; color:var(--ink-secondary);">${p.terrain[lang]} · ${p.weight}</div>
          </div>
          <span class="mono" style="font-weight:600;">$${p.price}</span>
        </button>
      `
      )
      .join("");
  };

  renderResults("");
  input?.focus();
  input?.addEventListener("input", (e) => renderResults(e.target.value));
}

export function openSizeGuideModal() {
  const lang = store.state.lang;
  openModal(
    t("sizeGuide"),
    `
      <p style="margin:0 0 1rem; font-size:0.9rem; color:var(--ink-secondary);">
        ${
          lang === "tr"
            ? "KINETIC silüetleri standart kalıptadır (True to Spec). İki beden arasındaysanız uzun mesafe koşularında yarım beden büyük tercih edin."
            : "KINETIC silhouettes run true to spec. If you are between sizes for marathon distances, size up half a step."
        }
      </p>
      <table class="spec-table mono">
        <thead>
          <tr><th>EU</th><th>US</th><th>UK</th><th>CM</th></tr>
        </thead>
        <tbody>
          ${SIZE_GUIDE.map((r) => `<tr><td>${r.eu}</td><td>${r.us}</td><td>${r.uk}</td><td>${r.cm} cm</td></tr>`).join("")}
        </tbody>
      </table>
    `,
    true
  );
}

export function openFittingModal(defaultCity = "Zurich") {
  const lang = store.state.lang;
  openModal(
    t("bookFitting"),
    `
      <form id="fitting-form" class="form-stack">
        <p style="margin:0; font-size:0.9rem; color:var(--ink-secondary);">
          ${
            lang === "tr"
              ? "30 dakikalık ücretsiz 3D yürüyüş analizi ve kişisel taban kalibrasyonu için randevunuzu planlayın."
              : "Schedule a complimentary 30-minute 3D gait telemetry session with our footwear specialists."
          }
        </p>
        <div class="form-field">
          <label for="fit-city">${lang === "tr" ? "Amiral Mağaza" : "Flagship Lab"}</label>
          <select id="fit-city" class="text-input">
            ${STORES.map((s) => `<option value="${s.city}" ${s.city === defaultCity ? "selected" : ""}>${s.city} — ${s.address}</option>`).join("")}
          </select>
        </div>
        <div class="form-field">
          <label for="fit-name">${lang === "tr" ? "Ad Soyad" : "Full Name"}</label>
          <input id="fit-name" type="text" class="text-input" required placeholder="Alex Rivera" />
        </div>
        <div class="form-field">
          <label for="fit-email">${lang === "tr" ? "E-posta" : "Email"}</label>
          <input id="fit-email" type="email" class="text-input" required placeholder="alex@domain.com" />
        </div>
        <div class="form-field">
          <label for="fit-date">${lang === "tr" ? "Tercih Edilen Tarih" : "Preferred Date"}</label>
          <input id="fit-date" type="date" class="text-input" required />
        </div>
        <button type="submit" class="btn btn-primary btn-full">${lang === "tr" ? "Randevuyu Onayla" : "Confirm Appointment"}</button>
      </form>
    `,
    true
  );

  $("#fitting-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const city = $("#fit-city")?.value || defaultCity;
    const name = $("#fit-name")?.value || "";
    $("#app-modal-body").innerHTML = `
      <div style="text-align:center; padding:1.5rem 0.5rem;">
        <div style="width:48px; height:48px; border-radius:50%; background:var(--status-success-bg); color:var(--status-success); display:inline-flex; align-items:center; justify-content:center; margin-bottom:1rem;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3 style="margin:0 0 0.5rem;">${lang === "tr" ? "Randevunuz Onaylandı" : "Appointment Confirmed"}</h3>
        <p style="margin:0 0 1.5rem; font-size:0.92rem; color:var(--ink-secondary);">
          ${
            lang === "tr"
              ? `${name}, KINETIC ${city} Lab sizi bekliyor. Takvim daveti e-posta adresinize gönderildi.`
              : `${name}, KINETIC ${city} Lab is reserved for you. A calendar invite has been sent to your inbox.`
          }
        </p>
        <button type="button" class="btn btn-dark" data-close-overlays>${lang === "tr" ? "Tamam" : "Done"}</button>
      </div>
    `;
  });
}

export function openCheckoutModal() {
  const lang = store.state.lang;
  const { total, itemCount } = store.getBagTotals();
  openModal(
    lang === "tr" ? "Ekspres Ödeme" : "Express Checkout",
    `
      <form id="checkout-form" class="form-stack">
        <div style="padding:0.9rem 1rem; border-radius:var(--radius-md); background:var(--bg-plinth); display:flex; justify-content:space-between; font-size:0.9rem;">
          <span>${itemCount} ${lang === "tr" ? "ürün" : "item(s)"}</span>
          <strong class="mono">$${total}</strong>
        </div>
        <div class="form-field">
          <label for="chk-name">${lang === "tr" ? "Teslimat Alıcısı" : "Recipient Full Name"}</label>
          <input id="chk-name" type="text" class="text-input" required placeholder="Alex Rivera" />
        </div>
        <div class="form-field">
          <label for="chk-email">${lang === "tr" ? "E-posta" : "Email for Receipt"}</label>
          <input id="chk-email" type="email" class="text-input" required placeholder="alex@domain.com" />
        </div>
        <div class="form-field">
          <label for="chk-addr">${lang === "tr" ? "Teslimat Adresi" : "Shipping Address"}</label>
          <input id="chk-addr" type="text" class="text-input" required placeholder="Bahnhofstrasse 42, Zurich" />
        </div>
        <button type="submit" class="btn btn-primary btn-full">${
          lang === "tr" ? `Siparişi Tamamla — $${total}` : `Place Order — $${total}`
        }</button>
      </form>
    `,
    true
  );

  $("#checkout-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const orderId = `KN-${Math.floor(100000 + Math.random() * 900000)}`;
    store.clearBag();
    $("#app-modal-body").innerHTML = `
      <div style="text-align:center; padding:1.5rem 0.5rem;">
        <div style="width:52px; height:52px; border-radius:50%; background:var(--status-success-bg); color:var(--status-success); display:inline-flex; align-items:center; justify-content:center; margin-bottom:1rem;">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <div class="mono" style="font-size:0.8rem; color:var(--ink-tertiary); margin-bottom:0.35rem;">${orderId}</div>
        <h3 style="margin:0 0 0.5rem;">${lang === "tr" ? "Siparişiniz Alındı" : "Order Confirmed"}</h3>
        <p style="margin:0 0 1.5rem; font-size:0.92rem; color:var(--ink-secondary);">
          ${
            lang === "tr"
              ? "Zürih dağıtım merkezimizden ekspres kurye ile 24 saat içinde kargoya verilecektir."
              : "Your pair is being prepared at our Zurich dispatch studio for 24-hour express courier delivery."
          }
        </p>
        <button type="button" class="btn btn-dark" data-close-overlays>${lang === "tr" ? "Alışverişe Dön" : "Continue Exploring"}</button>
      </div>
    `;
  });
}

export function openInfoModal(topic) {
  const lang = store.state.lang;
  const content = {
    terms: {
      title: t("terms"),
      body:
        lang === "tr"
          ? "Tüm KINETIC ürünleri 2 yıl yapısal karbon plaka ve taban garantisi kapsamındadır. Numaralı serilerde kişi başı en fazla 2 çift sınırı uygulanır."
          : "Every KINETIC silhouette carries a 2-year structural warranty covering carbon plate integrity and sole delamination. Numbered releases are limited to 2 pairs per client."
    },
    privacy: {
      title: t("privacy"),
      body:
        lang === "tr"
          ? "Gizliliğinize saygı duyuyoruz. Sepet ve dil tercihleriniz yalnızca tarayıcınızda yerel olarak saklanır; üçüncü taraflarla paylaşılmaz."
          : "We respect your privacy. Shopping bag and language preferences remain strictly local to your browser and are never sold to third parties."
    },
    shipping: {
      title: t("shipping"),
      body:
        lang === "tr"
          ? "$250 üzeri tüm siparişlerde dünya çapında ücretsiz ekspres kurye teslimatı. 30 gün boyunca koşulsuz ücretsiz iade ve beden değişimi."
          : "Complimentary worldwide express courier shipping on orders over $250. Enjoy 30-day complimentary returns and size exchanges on all unworn or lab-tested pairs."
    },
    contact: {
      title: t("contact"),
      body:
        lang === "tr"
          ? "KINETIC Concierge: concierge@kinetic-labs.ch · Zürih Stüdyo Hattı: +41 44 500 20 90 (Pzt–Cmt 09:00–19:00 CET)."
          : "KINETIC Concierge: concierge@kinetic-labs.ch · Zurich Studio Desk: +41 44 500 20 90 (Mon–Sat, 09:00–19:00 CET)."
    }
  };
  const item = content[topic] || content.contact;
  openModal(item.title, `<p style="margin:0; font-size:0.95rem; color:var(--ink-secondary); line-height:1.65;">${item.body}</p>`, true);
}
