const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const toast = $("#toast");
const toastText = $("#toastText");
const year = $("#year");
const hint = $("#ctaHint");
const ctaButton = $("#ctaButton");
const finalCta = $("#finalCta");
const progressBar = $("#progressBar");
const bookingForm = $("#bookingForm");
const bookingSubmit = $("#bookingSubmit");

let toastTimer = null;

function showToast(message) {
  if (!toast || !toastText) return;
  toastText.textContent = message;
  toast.classList.add("is-on");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-on"), 2400);
}

function setHint(text) {
  if (!hint) return;
  hint.textContent = text;
}

function enhanceButtonGradient(btn) {
  if (!btn) return;
  btn.addEventListener("pointermove", (e) => {
    const rect = btn.getBoundingClientRect();
    const x = Math.min(Math.max(0, e.clientX - rect.left), rect.width);
    const y = Math.min(Math.max(0, e.clientY - rect.top), rect.height);
    const xp = (x / rect.width) * 100;
    const yp = (y / rect.height) * 100;
    btn.style.background = `radial-gradient(160px 110px at ${xp}% ${yp}%, rgba(255,255,255,0.2), transparent 64%), linear-gradient(135deg, rgba(96, 165, 250, 0.95), rgba(34, 211, 238, 0.88))`;
  });
  btn.addEventListener("pointerleave", () => {
    btn.style.background =
      "linear-gradient(135deg, rgba(96, 165, 250, 0.95), rgba(34, 211, 238, 0.88))";
  });
}

function wireConsultationCta(btn) {
  if (!btn) return;
  btn.addEventListener("click", () => {
    showToast("Спасибо. Мы свяжемся с вами в ближайшее время.");
    setHint("Кратко опишите контекст — мы предложим план работы.");
  });
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
}

function initBookingForm() {
  if (!bookingForm) return;

  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  bookingForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fd = new FormData(bookingForm);
    const name = String(fd.get("name") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const service = String(fd.get("service") || "").trim();
    const message = String(fd.get("message") || "").trim();

    const nameEl = bookingForm.elements.namedItem("name");
    const emailEl = bookingForm.elements.namedItem("email");
    const serviceEl = bookingForm.elements.namedItem("service");
    const messageEl = bookingForm.elements.namedItem("message");

    const bad = [];
    if (!name) bad.push(nameEl);
    if (!validateEmail(email)) bad.push(emailEl);
    if (!service) bad.push(serviceEl);
    if (!message) bad.push(messageEl);

    [nameEl, emailEl, serviceEl, messageEl].forEach((el) => {
      if (!el) return;
      el.setAttribute("aria-invalid", "false");
    });

    if (bad.length) {
      bad.forEach((el) => el && el.setAttribute("aria-invalid", "true"));
      const first = bad.find(Boolean);
      if (first && typeof first.focus === "function") first.focus();
      showToast("Пожалуйста, заполните обязательные поля.");
      return;
    }

    if (bookingSubmit) bookingSubmit.classList.add("is-loading");
    showToast("Запрос принят. Готовим следующие шаги.");

    window.setTimeout(
      () => {
        if (bookingSubmit) bookingSubmit.classList.remove("is-loading");
        bookingForm.reset();
        if (hint)
          hint.textContent =
            "30‑минутная установочная встреча. Чёткие следующие шаги. Без обязательств.";
        showToast("Спасибо. Мы свяжемся с вами в течение 1 рабочего дня.");
      },
      prefersReduced ? 450 : 900
    );
  });
}

function initReveal() {
  const nodes = $$("[data-reveal]");
  if (nodes.length === 0) return;

  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (prefersReduced) {
    nodes.forEach((n) => n.classList.add("is-in"));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -10% 0px" }
  );

  nodes.forEach((n, idx) => {
    n.style.transitionDelay = `${Math.min(idx * 60, 320)}ms`;
    io.observe(n);
  });
}

function initProgress() {
  if (!progressBar) return;
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (prefersReduced) return;

  let raf = 0;
  const update = () => {
    raf = 0;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const p = Math.min(1, Math.max(0, window.scrollY / max));
    progressBar.style.width = `${(p * 100).toFixed(2)}%`;
  };

  const onScroll = () => {
    if (raf) return;
    raf = window.requestAnimationFrame(update);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
}

function initCardTilt() {
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (prefersReduced) return;

  // Disable on touch-first devices
  const finePointer = window.matchMedia?.("(pointer: fine)")?.matches;
  if (!finePointer) return;

  const cards = $$(".tile, .benefit, .case, .profile");
  if (cards.length === 0) return;

  const maxDeg = 3;

  cards.forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const ry = (px - 0.5) * (maxDeg * 2);
      const rx = -(py - 0.5) * (maxDeg * 2);
      el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--rx", `0deg`);
      el.style.setProperty("--ry", `0deg`);
    });
  });
}

if (year) year.textContent = String(new Date().getFullYear());

enhanceButtonGradient(ctaButton);
wireConsultationCta(ctaButton);
wireConsultationCta(finalCta);

initReveal();
initProgress();
initCardTilt();
initBookingForm();

