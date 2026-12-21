import { products } from "./products.js";

const state = {
  finish: "combo",
  volume: 15,
  photo: 0,
};

const money = (value) => `${value.toLocaleString("uk-UA")} грн`;

const current = () =>
  products.find((item) => item.finish === state.finish && item.volume === state.volume) ||
  products.find((item) => item.finish === state.finish);

const finishNote = {
  combo: "Темне покриття верху й низу, полірований світлий пояс, притискна дуга і клапани на кришці.",
  black: "Суцільне термостійке чорне покриття: менше видно кіптяву багаття, простіше очистити після вогню.",
};

const modes = {
  pressure: "Скороварка: кришка герметично затиснута, робочий тиск 1,5 атм і температура до 120 °C. Так швидше розм'якшується м'ясо на кістці.",
  kazan: "Класичний казан: готування без тиску, коли потрібен звичний режим для плову, супу чи тушкування.",
  roast: "Жаровня: без кришки можна обсмажити м'ясо й овочі, а вже потім довести страву.",
  steam: "Пароварка: магазин зазначає цей режим із решіткою на дні. Окрему решітку в картках цих казанів не вказано — уточніть комплектацію під час замовлення.",
};

const commonExtras = [
  ["Лопатка узбецька з дерев'яною ручкою, 47 см", "300 грн"],
  ["Ополоник узбецький з дерев'яною ручкою, 47 см", "300 грн"],
  ["Шумівка узбецька з дерев'яною ручкою, 47 см", "300 грн"],
  ["Шумівка плоска узбецька, 47 см", "300 грн"],
  ["Клапан RASHKO BABA, оригінал", "300 грн"],
];

function extrasFor(product) {
  const list = [...commonExtras];
  const stand = {
    5: ["Підставка під афганський казан, 225 мм", "650 грн"],
    8: ["Підставка під афганський казан, 225 мм", "650 грн"],
    10: ["Підставка під афганський казан, 270 мм", "700 грн"],
    12: ["Підставка під афганський казан, 270 мм", "700 грн"],
    15: ["Підставка під афганський казан, 270 мм", "700 грн"],
    20: ["Підставка під афганський казан, 270 мм", "700 грн"],
    30: ["Підставка під афганський казан, 270 мм", "700 грн"],
    50: ["Підставка під афганський казан, 325 мм", "750 грн"],
    80: ["Підставка під афганський казан, 325 мм", "750 грн"],
  };
  if (stand[product.volume]) list.unshift(stand[product.volume]);

  if (product.volume === 5) list.push(["Силіконовий ущільнювач 5 л", "250 грн"]);
  if (product.volume === 8) list.push(["Силіконовий ущільнювач 8 л", "250 грн"]);
  if ([10, 12, 15, 20].includes(product.volume)) {
    list.push(["Силіконовий ущільнювач 10, 12, 15, 20, 30 л", "250 грн"]);
  }
  if (product.volume === 30 && product.finish === "black") {
    list.push(["Силіконовий ущільнювач 10, 12, 15, 20, 30 л", "250 грн"]);
  }
  if (product.volume === 30 && product.finish === "combo") {
    list.push(["Силіконовий ущільнювач 30 і 50 л комбінований, 50 л чорний", "300 грн"]);
  }
  if (product.volume === 50) {
    list.push(["Силіконовий ущільнювач 30 і 50 л комбінований, 50 л чорний", "300 грн"]);
  }
  return list;
}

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

function renderCatalog() {
  const product = current();
  state.volume = product.volume;
  if (state.photo >= product.photos.length) state.photo = 0;

  document.querySelectorAll("[data-finish]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.finish === state.finish);
  });
  document.getElementById("finish-note").textContent = finishNote[state.finish];

  const volumes = products.filter((item) => item.finish === state.finish);
  const row = document.getElementById("volume-row");
  row.innerHTML = volumes
    .map(
      (item) =>
        `<button type="button" class="volume-btn${item.volume === product.volume ? " is-active" : ""}" data-volume="${item.volume}">${item.volume} л</button>`
    )
    .join("");

  const photo = product.photos[state.photo];
  const img = document.getElementById("main-photo");
  img.src = photo;
  img.alt = product.name;
  document.getElementById("photo-badge").textContent = `${product.volume} л`;

  document.getElementById("thumbs").innerHTML = product.photos
    .map(
      (src, index) =>
        `<button type="button" class="thumb${index === state.photo ? " is-active" : ""}" data-photo="${index}" aria-label="Фото ${index + 1}"><img src="${src}" alt="" /></button>`
    )
    .join("");

  document.getElementById("sku-label").textContent = product.sku;
  document.getElementById("product-name").textContent = product.name;
  document.getElementById("product-price").textContent = money(product.price);
  document.getElementById("product-blurb").textContent = product.blurb;
  document.getElementById("specs").innerHTML = specRows(product)
    .map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`)
    .join("");

  document.getElementById("sticky-name").textContent = `${product.volume} л · ${product.finish === "combo" ? "комбінований" : "чорний"}`;
  document.getElementById("sticky-price").textContent = money(product.price);
  document.getElementById("order-pick").textContent = `Обрано: ${product.name}, ${money(product.price)}, код ${product.sku}.`;

  const mail = document.getElementById("mail-order");
  const subject = encodeURIComponent(`Замовлення: ${product.name}`);
  const body = encodeURIComponent(
    `Добрий день! Хочу замовити ${product.name}, код ${product.sku}, ціна ${money(product.price)}.`
  );
  mail.href = `mailto:Picnicshop2019@gmail.com?subject=${subject}&body=${body}`;

  renderExtras(product);
}

function renderExtras(product) {
  document.getElementById("extras-list").innerHTML = extrasFor(product)
    .map(([name, price]) => `<article class="extra"><span>${name}</span><strong>${price}</strong></article>`)
    .join("");
}

function renderFaq() {
  const items = [
    [
      "Чому фактичний об'єм менший за цифру в назві?",
      "Під час готування під тиском має лишатися місце для парової подушки, тому корисний об'єм менший. Наприклад, у комбінованого 15 л фактичний об'єм — 10 л.",
    ],
    [
      "На чому можна готувати?",
      "Казани підходять для багаття, мангала, печі під казан, газової та електричної плити. На індукції потрібен феромагнітний адаптер, бо корпус алюмінієвий.",
    ],
    [
      "Чи можна готувати без тиску?",
      "Так. Казан працює як скороварка, як класичний казан або жаровня без кришки, а також як пароварка з решіткою на дні.",
    ],
    [
      "Коли можна відкривати кришку?",
      "Не відкручуйте гвинт одразу після вогню. Зачекайте 5–10 хвилин, обережно підніміть клапани і відкривайте лише після повного виходу пари.",
    ],
    [
      "Чи можна мити в посудомийці?",
      "Ні. Виробник радить мити вручну теплою водою з м'яким засобом без абразивів.",
    ],
  ];
  document.getElementById("faq-list").innerHTML = items
    .map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`)
    .join("");
}

function orderText() {
  const product = current();
  return `Замовлення: ${product.name}, код ${product.sku}, ${money(product.price)}. Телефон магазину: +38 (098) 100 06 73.`;
}

function bind() {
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
      state.photo = 0;
      renderCatalog();
    }
    const volume = event.target.closest("[data-volume]");
    if (volume) {
      state.volume = Number(volume.dataset.volume);
      state.photo = 0;
      renderCatalog();
    }
    const photo = event.target.closest("[data-photo]");
    if (photo) {
      state.photo = Number(photo.dataset.photo);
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

  document.getElementById("copy-order").addEventListener("click", async () => {
    const status = document.getElementById("copy-status");
    try {
      await navigator.clipboard.writeText(orderText());
      status.textContent = "Заявку скопійовано. Надішліть її магазину або продиктуйте телефоном.";
    } catch {
      status.textContent = orderText();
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
  const volume = document.getElementById("volume-row");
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

function watchOrderBar() {
  const order = document.getElementById("order");
  const sticky = document.getElementById("sticky-cta");
  const orderObserver = new IntersectionObserver(
    ([entry]) => {
      sticky.classList.toggle("is-hidden", entry.isIntersecting);
    },
    { threshold: 0.18 }
  );
  orderObserver.observe(order);
}

function setupHeroVideo() {
  const video = document.querySelector(".hero-video");
  if (!video) return;
  const phone = window.matchMedia("(max-width: 759px)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const sync = () => {
    const allow = phone.matches && !motion.matches;
    if (allow) {
      if (video.getAttribute("src") !== "/video/hero-mobile.mp4") {
        video.src = "/video/hero-mobile.mp4";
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

function setupMotion() {
  if (reduced()) return;
  const embers = document.querySelector(".embers");
  for (let i = 0; i < 14; i += 1) {
    const spark = document.createElement("span");
    spark.style.left = `${6 + i * 6.5}%`;
    spark.style.animationDelay = `${i * 0.45}s`;
    spark.style.animationDuration = `${6 + (i % 4)}s`;
    embers.appendChild(spark);
  }
  const nodes = document.querySelectorAll(".section, .hero-copy, .hero-card");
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

renderFaq();
document.getElementById("mode-panel").innerHTML = `<p>${modes.pressure}</p>`;
bind();
renderCatalog();
watchOrderBar();
setupHeroVideo();
setupMotion();
