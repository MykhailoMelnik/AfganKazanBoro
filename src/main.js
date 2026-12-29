import { products } from "./products.js";
import { setupGoogleAds, trackPurchaseConversion } from "./google-ads.js";

const state = {
  finish: "combo",
  volume: 15,
};

const money = (value) => `${value.toLocaleString("uk-UA")} грн`;

const current = () =>
  products.find((item) => item.finish === state.finish && item.volume === state.volume) ||
  products.find((item) => item.finish === state.finish);

const modes = {
  pressure: "Скороварка: кришка герметично затиснута, робочий тиск 1,5 атм і температура до 120 °C. Так швидше розм'якшується м'ясо на кістці.",
  kazan: "Класичний казан: готування без тиску, коли потрібен звичний режим для плову, супу чи тушкування.",
  roast: "Жаровня: без кришки можна обсмажити м'ясо й овочі, а вже потім довести страву.",
  steam: "Пароварка: магазин зазначає цей режим із решіткою на дні. Окрему решітку в картках цих казанів не вказано — уточніть комплектацію під час замовлення.",
};

function specRows(product) {
  const rows = [
    ["Для кого", `${product.people}, ${product.portions}`],
    ["Номінальний об'єм", `${product.volume} л`],
  ];
  if (product.actualVolume) rows.push(["Фактичний об'єм", product.actualVolume]);
  rows.push(
    ["Матеріал", "алюміній"],
    ["Стінки", "6–12 мм"],
    ["Тиск / температура", "1,5 атм / 120 °C"]
  );
  if (product.weight) rows.push(["Вага", product.weight]);
  if (product.height) rows.push(["Висота", product.height]);
  if (product.center) rows.push(["Діаметр центру", product.center]);
  return rows;
}

let catalogReady = false;

function replayClass(node, className) {
  if (!node || reduced()) return;
  node.classList.remove(className);
  void node.offsetWidth;
  node.classList.add(className);
}

function swapPhoto(img, src, alt) {
  img.alt = alt;
  if (img.getAttribute("src") === src) return;
  if (!catalogReady || reduced()) {
    img.src = src;
    return;
  }
  img.classList.add("is-swap");
  const show = () => {
    window.setTimeout(() => img.classList.remove("is-swap"), 90);
  };
  img.addEventListener("load", show, { once: true });
  img.src = src;
  if (img.complete) show();
}

function renderCatalog() {
  const product = current();
  state.volume = product.volume;

  document.querySelectorAll("[data-finish]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.finish === state.finish);
  });

  const volumes = products.filter((item) => item.finish === state.finish);
  const row = document.getElementById("volume-row");
  row.innerHTML = volumes
    .map(
      (item) =>
        `<button type="button" class="volume-btn${item.volume === product.volume ? " is-active" : ""}" data-volume="${item.volume}" aria-pressed="${item.volume === product.volume}"><strong>${item.volume}</strong> л</button>`
    )
    .join("");

  const img = document.getElementById("main-photo");
  swapPhoto(img, product.photos[0], product.name);

  const badge = document.getElementById("photo-badge");
  const badgeText = `${product.volume} л`;
  if (badge.textContent !== badgeText) {
    badge.textContent = badgeText;
    if (catalogReady) replayClass(badge, "is-tick");
  }

  document.getElementById("product-name").textContent = product.name;

  const price = document.getElementById("volume-price");
  const priceText = money(product.price);
  if (price.textContent !== priceText) {
    price.textContent = priceText;
    if (catalogReady) replayClass(price, "is-tick");
  }

  document.getElementById("product-blurb").textContent = product.blurb;
  document.getElementById("specs").innerHTML = specRows(product)
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("");

  document.getElementById("sticky-name").textContent = `${product.volume} л · ${product.finish === "combo" ? "комбінований" : "чорний"}`;
  document.getElementById("sticky-price").textContent = money(product.price);
  renderOrderSelection(product);
  catalogReady = true;
}

function renderOrderSelection(product = current()) {
  document.getElementById("order-kazan").textContent = product.finish === "combo" ? "комбінований" : "чорний";
  document.getElementById("order-volume").textContent = `${product.volume} л`;
  document.getElementById("order-price").textContent = money(product.price);
}

function bind() {
  document.querySelector(".brand").addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const root = document.documentElement;
    const previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    root.scrollTop = 0;
    document.body.scrollTop = 0;
    root.style.scrollBehavior = previous;
    if (location.hash) history.pushState(null, "", `${location.pathname}${location.search}`);
  });

  document.querySelector(".menu-btn").addEventListener("click", (event) => {
    const nav = document.getElementById("mobile-nav");
    const open = nav.hasAttribute("hidden");
    nav.toggleAttribute("hidden", !open);
    event.currentTarget.setAttribute("aria-expanded", String(open));
  });

  document.getElementById("mobile-nav").addEventListener("click", () => {
    document.getElementById("mobile-nav").setAttribute("hidden", "");
    document.querySelector(".menu-btn").setAttribute("aria-expanded", "false");
  });

  document.addEventListener("click", (event) => {
    const orderLink = event.target.closest('#order-selected, .sticky-cta a[href="#order"], a[href="#order"]');
    if (orderLink && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      openOrderModal();
      return;
    }
    if (event.target.closest("[data-close-order]")) {
      closeOrderModal();
      return;
    }
    const link = event.target.closest('a[href="#catalog"]');
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    scrollToCatalog();
    if (location.hash !== "#catalog") history.pushState(null, "", "#catalog");
  });

  window.addEventListener("hashchange", () => {
    if (location.hash === "#catalog") scrollToCatalog({ updateHash: false });
  });

  if (location.hash === "#catalog") {
    requestAnimationFrame(() => scrollToCatalog({ updateHash: false }));
  }

  document.body.addEventListener("click", (event) => {
    const finish = event.target.closest("[data-finish]");
    if (finish) {
      state.finish = finish.dataset.finish;
      const still = products.find((item) => item.finish === state.finish && item.volume === state.volume);
      if (!still) state.volume = state.finish === "black" ? 10 : 15;
      renderCatalog();
    }
    const volume = event.target.closest("[data-volume]");
    if (volume) {
      state.volume = Number(volume.dataset.volume);
      renderCatalog();
    }
    const mode = event.target.closest("[data-mode]");
    if (mode) {
      document.querySelectorAll("[data-mode]").forEach((btn) => {
        const on = btn === mode;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-selected", String(on));
      });
      document.getElementById("mode-panel").innerHTML = `<p>${modes[mode.dataset.mode]}</p>`;
    }
  });
}

function reduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToCatalog() {
  const catalog = document.getElementById("catalog");
  const head = catalog.querySelector(".section-head");
  const title = document.getElementById("catalog-title");
  const volume = document.querySelector(".volume-picker");
  const header = document.querySelector(".site-header");
  catalog.classList.add("is-in");
  catalog.style.transition = "none";
  catalog.style.transform = "none";
  catalog.style.opacity = "1";

  const headerBottom = header.getBoundingClientRect().height;
  const gap = 20;
  const headTop = head.getBoundingClientRect().top + window.scrollY;
  let top = headTop - headerBottom - gap;

  const sticky = document.getElementById("sticky-cta");
  const stickyOn =
    sticky &&
    getComputedStyle(sticky).display !== "none" &&
    !sticky.classList.contains("is-hidden");
  const visibleBottom = stickyOn ? sticky.getBoundingClientRect().top - 12 : window.innerHeight - 16;
  const volumeBottom = volume.getBoundingClientRect().bottom + window.scrollY;
  const titleTop = title.getBoundingClientRect().top + window.scrollY;
  const projectedVolumeBottom = volumeBottom - top;

  if (projectedVolumeBottom > visibleBottom) {
    const needed = volumeBottom - visibleBottom;
    const maxTopKeepingTitle = titleTop - headerBottom - gap;
    top = needed <= maxTopKeepingTitle ? needed : top;
  }

  catalog.style.transition = "";
  catalog.style.transform = "";
  catalog.style.opacity = "";

  window.scrollTo({
    top: Math.max(0, Math.round(top)),
    behavior: reduced() ? "auto" : "smooth",
  });
}

let orderOpener = null;

function resetOrderForm() {
  const form = document.getElementById("order-form");
  const result = document.getElementById("order-result");
  form.reset();
  form.classList.remove("is-sent");
  result.hidden = true;
  result.textContent = "";
}

let orderCloseTimer = 0;

function syncOrderViewport() {
  const modal = document.getElementById("order-modal");
  const viewport = window.visualViewport;
  const height = viewport?.height || window.innerHeight;
  const offset = viewport?.offsetTop || 0;
  modal.style.setProperty("--vv-height", `${Math.round(height)}px`);
  modal.style.setProperty("--vv-offset", `${Math.round(offset)}px`);
  modal.classList.toggle("is-compact", height < 560);
}

function openOrderModal() {
  const modal = document.getElementById("order-modal");
  orderOpener = document.activeElement;
  resetOrderForm();
  renderOrderSelection();
  window.clearTimeout(orderCloseTimer);
  modal.hidden = false;
  document.body.classList.add("modal-open");
  syncOrderViewport();
  if (reduced()) {
    modal.classList.add("is-open");
  } else {
    requestAnimationFrame(() => modal.classList.add("is-open"));
  }
  document.querySelector('#order-form [name="name"]').focus();
}

function closeOrderModal() {
  const modal = document.getElementById("order-modal");
  modal.classList.remove("is-open");
  const finish = () => {
    modal.hidden = true;
    document.body.classList.remove("modal-open");
    if (orderOpener && typeof orderOpener.focus === "function") orderOpener.focus();
  };
  window.clearTimeout(orderCloseTimer);
  if (reduced()) finish();
  else orderCloseTimer = window.setTimeout(finish, 220);
}

function bindOrderForm() {
  const form = document.getElementById("order-form");
  const result = document.getElementById("order-result");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    if (!name || !phone) return;
    const product = current();
    form.reset();
    form.classList.add("is-sent");
    result.hidden = false;
    result.textContent = "Дякуємо за замовлення. Наш менеджер зв’яжеться з вами.";
    fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        phone,
        kazan: product.name,
        sku: product.sku,
        volume: product.volume,
        price: product.price,
      }),
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload?.ok === true) trackPurchaseConversion(product.price);
      })
      .catch(() => {});
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !document.getElementById("order-modal").hidden) {
      closeOrderModal();
    }
  });
  const keepOrderControlsVisible = () => {
    const dialog = document.querySelector(".order-dialog");
    const button = form.querySelector('button[type="submit"]');
    const active = document.activeElement;
    if (!dialog || !button) return;
    const dialogBox = dialog.getBoundingClientRect();
    [active, button].forEach((node) => {
      if (!(node instanceof HTMLElement) || !dialog.contains(node)) return;
      const box = node.getBoundingClientRect();
      if (box.bottom > dialogBox.bottom - 8) dialog.scrollTop += box.bottom - dialogBox.bottom + 8;
      if (box.top < dialogBox.top + 8) dialog.scrollTop -= dialogBox.top - box.top + 8;
    });
  };
  form.addEventListener("focusin", () => {
    window.setTimeout(keepOrderControlsVisible, 50);
  });
  const syncIfOpen = () => {
    if (document.getElementById("order-modal").hidden) return;
    syncOrderViewport();
    keepOrderControlsVisible();
  };
  window.visualViewport?.addEventListener("resize", syncIfOpen);
  window.visualViewport?.addEventListener("scroll", syncIfOpen);
  window.addEventListener("resize", syncIfOpen);
}

function setupHeroVideo() {
  const video = document.querySelector(".hero-video");
  if (!video) return;
  const phone = window.matchMedia("(max-width: 759px)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = () => {
    const allow = !motion.matches;
    if (allow) {
      const src = "/video/hero-desktop.mp4";
      if (video.getAttribute("src") !== src) {
        video.src = src;
      }
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.play().catch(() => {});
      return;
    }
    video.pause();
    video.removeAttribute("src");
    video.load();
  };
  phone.addEventListener("change", sync);
  motion.addEventListener("change", sync);
  sync();
}

function setupPointerGlow() {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const cards = document.querySelectorAll(
    ".photo-stage, .config-pick, .config-detail, .why-grid article, .mode-panel, .steps li, .order-dialog, .sticky-cta"
  );

  const onMove = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
    card.style.setProperty("--my", `${event.clientY - rect.top}px`);
  };

  const sync = () => {
    const enable = fine.matches && !motion.matches;
    cards.forEach((card) => {
      card.classList.toggle("glow-card", enable);
      card.removeEventListener("pointermove", onMove);
      if (enable) card.addEventListener("pointermove", onMove, { passive: true });
    });
  };

  fine.addEventListener("change", sync);
  motion.addEventListener("change", sync);
  sync();
}

function setupMagneticPull() {
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const blocks = [
    document.querySelector("#catalog .wrap"),
    document.querySelector("#why .wrap"),
    document.querySelector("#use .wrap"),
    document.querySelector(".site-footer"),
  ].filter(Boolean);

  const state = blocks.map((el) => ({ el, current: 0, target: 0 }));
  let lastY = window.scrollY;
  let goingDown = false;
  let lastScrollAt = 0;
  let frame = 0;
  let running = false;

  const clear = () => {
    state.forEach((item) => {
      item.current = 0;
      item.target = 0;
      item.el.classList.remove("magnet");
      item.el.style.removeProperty("--magnet-y");
    });
  };

  const maxPull = () => (window.matchMedia("(max-width: 759px)").matches ? 12 : 14);

  const measure = () => {
    const y = window.scrollY;
    goingDown = y > lastY + 0.4 ? true : y < lastY - 0.4 ? false : goingDown;
    lastY = y;
    const vh = window.innerHeight;
    const pull = maxPull();
    const resting = performance.now() - lastScrollAt > 140;

    state.forEach((item, index) => {
      const rect = item.el.getBoundingClientRect();
      const prev = index === 0
        ? document.querySelector(".hero")
        : state[index - 1].el;
      const prevBottom = prev ? prev.getBoundingClientRect().bottom : 0;
      let target = 0;

      if (!resting && goingDown && rect.height > 0 && rect.bottom > 64 && rect.top < vh - 16) {
        const start = vh - 28;
        const settle = Math.max(88, Math.min(prevBottom + 16, 132));
        if (rect.top > settle && rect.top < start) {
          const t = (rect.top - settle) / Math.max(1, start - settle);
          target = pull * Math.min(1, Math.max(0, t));
        }
      }

      item.target = target;
    });
  };

  const tick = () => {
    if (!running) return;
    measure();
    let moving = false;
    state.forEach((item) => {
      item.current += (item.target - item.current) * 0.24;
      if (Math.abs(item.current - item.target) < 0.08) item.current = item.target;
      if (Math.abs(item.current) < 0.08 && item.target === 0) item.current = 0;
      if (item.current !== item.target || item.current !== 0) moving = true;
      item.el.style.setProperty("--magnet-y", `${item.current.toFixed(2)}px`);
    });
    const stillSettling = performance.now() - lastScrollAt < 220;
    if (moving || stillSettling) frame = requestAnimationFrame(tick);
    else running = false;
  };

  const start = () => {
    if (motion.matches) {
      running = false;
      cancelAnimationFrame(frame);
      clear();
      return;
    }
    lastScrollAt = performance.now();
    state.forEach((item) => item.el.classList.add("magnet"));
    if (!running) {
      running = true;
      frame = requestAnimationFrame(tick);
    }
  };

  window.addEventListener("scroll", start, { passive: true });
  window.addEventListener("resize", () => {
    if (motion.matches) start();
  }, { passive: true });
  motion.addEventListener("change", start);
  if (motion.matches) clear();
  else state.forEach((item) => item.el.classList.add("magnet"));
}

function setupMotion() {
  setupPointerGlow();
  setupMagneticPull();
  if (reduced()) return;
  const embers = document.querySelector(".embers");
  for (let i = 0; i < 14; i += 1) {
    const spark = document.createElement("span");
    spark.style.left = `${6 + i * 6.5}%`;
    spark.style.animationDelay = `${i * 0.45}s`;
    spark.style.animationDuration = `${6 + (i % 4)}s`;
    embers.appendChild(spark);
  }
  const nodes = document.querySelectorAll(".section, .hero-copy");
  nodes.forEach((node) => node.classList.add("reveal"));
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("is-in");
      });
    },
    { threshold: 0.12 }
  );
  nodes.forEach((node) => observer.observe(node));
}

setupGoogleAds();
document.getElementById("mode-panel").innerHTML = `<p>${modes.pressure}</p>`;
bind();
bindOrderForm();
renderCatalog();
setupHeroVideo();
setupMotion();
