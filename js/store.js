/* ==========================================================================
   KINETIC — Reactive Client Store (Cart, Language, Filters, Compare)
   ========================================================================== */

const STORAGE_KEY = "kinetic_store_v1";

const defaultState = {
  lang: "en",
  filter: "all",
  heroColorway: "chalk-cobalt",
  activeLayer: "plate",
  compareIds: ["aero-01-carbon", "stride-x", "monolith-trail"],
  promoCode: null,
  bag: []
};

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaultState };
    const parsed = JSON.parse(raw);
    return {
      ...defaultState,
      lang: parsed.lang === "tr" ? "tr" : "en",
      bag: Array.isArray(parsed.bag) ? parsed.bag : [],
      promoCode: parsed.promoCode || null
    };
  } catch {
    return { ...defaultState };
  }
}

class Store {
  constructor() {
    this.state = loadPersisted();
    this.listeners = new Set();
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  persist() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          lang: this.state.lang,
          bag: this.state.bag,
          promoCode: this.state.promoCode
        })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }

  notify() {
    this.persist();
    this.listeners.forEach((fn) => fn(this.state));
  }

  setLang(lang) {
    if (lang !== "en" && lang !== "tr") return;
    this.state.lang = lang;
    document.documentElement.lang = lang;
    this.notify();
  }

  setFilter(filter) {
    this.state.filter = filter;
    this.notify();
  }

  setHeroColorway(colorwayId) {
    this.state.heroColorway = colorwayId;
    this.notify();
  }

  setActiveLayer(layerId) {
    this.state.activeLayer = layerId;
    this.notify();
  }

  setCompareId(slotIndex, productId) {
    const next = [...this.state.compareIds];
    next[slotIndex] = productId;
    this.state.compareIds = next;
    this.notify();
  }

  addToBag({ productId, name, colorway, size, price, image }) {
    const key = `${productId}__${colorway}__${size}`;
    const existing = this.state.bag.find((item) => item.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      this.state.bag.push({ key, productId, name, colorway, size, price, image, qty: 1 });
    }
    this.notify();
  }

  updateQty(key, delta) {
    const idx = this.state.bag.findIndex((item) => item.key === key);
    if (idx === -1) return;
    const nextQty = this.state.bag[idx].qty + delta;
    if (nextQty <= 0) {
      this.state.bag.splice(idx, 1);
    } else {
      this.state.bag[idx].qty = nextQty;
    }
    this.notify();
  }

  removeFromBag(key) {
    this.state.bag = this.state.bag.filter((item) => item.key !== key);
    this.notify();
  }

  clearBag() {
    this.state.bag = [];
    this.state.promoCode = null;
    this.notify();
  }

  applyPromo(code) {
    const normalized = String(code || "").trim().toUpperCase();
    if (normalized === "KINETIC10") {
      this.state.promoCode = "KINETIC10";
      this.notify();
      return { ok: true, discountRate: 0.1 };
    }
    return { ok: false };
  }

  getBagTotals() {
    const itemCount = this.state.bag.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = this.state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = this.state.promoCode === "KINETIC10" ? Math.round(subtotal * 0.1) : 0;
    const freeShippingThreshold = 250;
    const shipping = subtotal === 0 || subtotal - discount >= freeShippingThreshold ? 0 : 18;
    const total = Math.max(0, subtotal - discount + shipping);
    return { itemCount, subtotal, discount, shipping, total, freeShippingThreshold };
  }
}

export const store = new Store();
