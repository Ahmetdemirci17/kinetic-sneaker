/* ==========================================================================
   KINETIC — Main Application Bootstrap & Event Delegation
   ========================================================================== */

import { PRODUCTS } from "./data.js";
import { store } from "./store.js";
import { initScrollChoreography, lockManualLayerSelection } from "./scroll.js";
import {
  t,
  showToast,
  renderStaticTranslations,
  renderHeroColorways,
  renderAnatomy,
  renderLineup,
  renderCompare,
  renderStores,
  renderBag,
  closeAllOverlays,
  openBagDrawer,
  openQuickView,
  openSearchModal,
  openSizeGuideModal,
  openFittingModal,
  openCheckoutModal,
  openInfoModal
} from "./ui.js";

function renderAll() {
  renderStaticTranslations();
  renderHeroColorways();
  renderAnatomy();
  renderLineup();
  renderCompare();
  renderStores();
  renderBag();
}

function setupScrollObservers() {
  const subnav = document.getElementById("product-subnav");
  const hero = document.getElementById("overview");

  if (subnav && hero) {
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        subnav.classList.toggle("visible", !entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    heroObserver.observe(hero);
  }

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }
}

function setupEvents() {
  document.addEventListener("click", (e) => {
    // 1. Prioritize direct inner action controls before card-level click handlers
    const quickAddBtn = e.target.closest("[data-quick-add]");
    if (quickAddBtn) {
      const product = PRODUCTS.find((p) => p.id === quickAddBtn.dataset.quickAdd);
      if (product) {
        const cw = product.colorways[0];
        store.addToBag({
          productId: product.id,
          name: product.name,
          colorway: cw.name,
          size: "42",
          price: product.price,
          image: cw.image
        });
        showToast(`${product.name} (EU 42) — ${t("addedToast")}`);
      }
      return;
    }

    const target = e.target.closest("button, a, [data-quick-view], [data-open-fitting], [data-scroll-to]");
    if (!target) return;

    if (target.dataset.lang) {
      store.setLang(target.dataset.lang);
      return;
    }

    if (target.dataset.heroColorway) {
      store.setHeroColorway(target.dataset.heroColorway);
      return;
    }

    if (target.dataset.layerId) {
      lockManualLayerSelection();
      store.setActiveLayer(target.dataset.layerId);
      return;
    }

    if (target.dataset.filter) {
      store.setFilter(target.dataset.filter);
      return;
    }

    if (target.dataset.quickView) {
      openQuickView(target.dataset.quickView);
      return;
    }

    if (target.dataset.scrollTo) {
      document.querySelector(target.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    if (target.dataset.qtyKey) {
      store.updateQty(target.dataset.qtyKey, Number(target.dataset.qtyDelta));
      return;
    }

    if (target.dataset.removeKey) {
      store.removeFromBag(target.dataset.removeKey);
      return;
    }

    if (target.id === "open-bag-btn") {
      openBagDrawer();
      return;
    }

    if (target.id === "open-search-btn") {
      openSearchModal();
      return;
    }

    if (target.hasAttribute("data-open-size-guide")) {
      openSizeGuideModal();
      return;
    }

    if (target.dataset.openFitting) {
      openFittingModal(target.dataset.openFitting);
      return;
    }

    if (target.id === "open-checkout-btn") {
      openCheckoutModal();
      return;
    }

    if (target.dataset.infoModal) {
      openInfoModal(target.dataset.infoModal);
      return;
    }

    if (target.id === "mobile-menu-btn") {
      const nav = document.getElementById("mobile-nav");
      const open = nav?.classList.toggle("open");
      target.setAttribute("aria-expanded", String(Boolean(open)));
      document.body.classList.toggle("no-scroll", Boolean(open));
      return;
    }

    if (target.id === "gallery-prev" || target.id === "gallery-next") {
      const track = document.getElementById("gallery-track");
      if (track) {
        const dir = target.id === "gallery-next" ? 1 : -1;
        track.scrollBy({ left: dir * Math.min(580, window.innerWidth * 0.8), behavior: "smooth" });
      }
      return;
    }

    if (target.hasAttribute("data-close-overlays")) {
      const jump = target.dataset.jump;
      closeAllOverlays();
      if (jump) {
        document.querySelector(jump)?.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    if (target.closest("#mobile-nav") && target.tagName === "A") {
      closeAllOverlays();
    }
  });

  document.addEventListener("change", (e) => {
    const select = e.target.closest("[data-compare-slot]");
    if (select) {
      store.setCompareId(Number(select.dataset.compareSlot), select.value);
    }
  });

  document.addEventListener("submit", (e) => {
    if (e.target.id === "promo-form") {
      e.preventDefault();
      const input = document.getElementById("promo-input");
      const res = store.applyPromo(input?.value);
      if (res.ok) {
        showToast(store.state.lang === "tr" ? "KINETIC10 (%10) uygulandı" : "KINETIC10 (10% off) applied");
      } else {
        showToast(store.state.lang === "tr" ? "Geçersiz kod (KINETIC10 deneyin)" : "Invalid code (try KINETIC10)");
      }
      return;
    }

    if (e.target.id === "newsletter-form") {
      e.preventDefault();
      const input = document.getElementById("newsletter-email");
      if (input && input.value.trim()) {
        input.value = "";
        showToast(store.state.lang === "tr" ? "Sınırlı sürüm listesine katıldınız" : "Joined KINETIC release dispatches");
      }
    }
  });

  document.getElementById("backdrop")?.addEventListener("click", closeAllOverlays);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllOverlays();
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    }
    if ((e.key === "Enter" || e.key === " ") && document.activeElement?.matches("[role='button'][data-quick-view], [role='button'][data-open-fitting], [role='button'][data-scroll-to]")) {
      e.preventDefault();
      document.activeElement.click();
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.lang = store.state.lang;
  store.subscribe(renderAll);
  renderAll();
  setupScrollObservers();
  initScrollChoreography();
  setupEvents();
});
