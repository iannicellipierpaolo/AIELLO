const qs = (selector) => document.querySelector(selector);
const qsa = (selector) => [...document.querySelectorAll(selector)];
const details = {
  conservativa: [
    "CONSERVATIVA",
    "Ci occupiamo della cura dei denti naturali, con un percorso definito dopo la visita e la valutazione delle tue esigenze.",
  ],
  ortodonzia: [
    "ORTODONZIA",
    "Valutiamo insieme l’allineamento dei denti e il percorso ortodontico più adatto alla tua situazione.",
  ],
  implantologia: [
    "IMPLANTOLOGIA",
    "Ti aiutiamo a comprendere le diverse fasi del trattamento e le possibilità da valutare durante una visita in studio.",
  ],
  igiene: [
    "IGIENE ORALE",
    "La prevenzione parte dall’igiene: valutiamo le tue abitudini e ti accompagniamo nella cura quotidiana del sorriso.",
  ],
  endodonzia: [
    "ENDODONZIA",
    "Un percorso dedicato alla cura della parte interna del dente, quando indicato dalla valutazione odontoiatrica.",
  ],
};
qsa(".profile-open").forEach(
  (b) =>
    (b.onclick = () =>
      b.dataset.profile === "antonio"
        ? showDetail(
            "IL PROFESSIONISTA",
            "DOTT. ANTONIO AIELLO",
            "Il dottor Antonio Aiello si occupa di odontoiatria e protesi dentaria. Lo studio si trova a Rossano, in Via Torre Pisani, 31.",
          )
        : showDetail(
            "LA PROFESSIONISTA",
            "DOTT.SSA IVANA COSTA",
            "La dottoressa Ivana Costa si occupa di ortodonzia all’interno dello Studio Dentistico Aiello e Costa a Rossano.",
          )),
);

const cards = qsa(".treatment");
const fan = qs(".card-fan");
const dots = qs(".dots");
const order = [2, 3, 4, 0, 1];
const mobile = matchMedia("(max-width: 768px)");
let active = 2;

function selectCard(index) {
  active = index;
  const position = order.indexOf(index);
  cards.forEach((card, i) => {
    const offset = ((i - index + 7) % 5) - 2;
    const distance = Math.abs(offset);
    card.style.setProperty("--x", offset * (mobile.matches ? 225 : 230) + "px");
    card.style.setProperty("--y", distance * (mobile.matches ? 25 : 22) + "px");
    card.style.setProperty("--rot", offset * (mobile.matches ? 10 : 12) + "deg");
    card.style.zIndex = 10 - distance;
    card.tabIndex = i === index ? 0 : -1;
  });
  [...dots.children].forEach((dot, i) => {
    dot.setAttribute("aria-current", String(position === i));
  });
  qs(".count").textContent = "0" + (position + 1) + " / 05";
}
function step(direction) {
  selectCard((active + direction + cards.length) % cards.length);
}
for (const index of order) {
  const dot = document.createElement("button");
  dot.setAttribute(
    "aria-label",
    "Mostra " + details[cards[index].dataset.treatment][0].toLowerCase(),
  );
  dot.addEventListener("click", () => selectCard(index));
  dots.append(dot);
}
cards.forEach((card, index) => {
  card.setAttribute("aria-label", details[card.dataset.treatment][0] + ", dettagli");
  card.addEventListener("click", () => {
    if (active !== index) return selectCard(index);
    if (card.dataset.treatment === "implantologia") {
      location.hash = "implantologia";
      return;
    }
    showDetail("TRATTAMENTI", ...details[card.dataset.treatment]);
  });
});
qs(".prev").addEventListener("click", () => step(-1));
qs(".next").addEventListener("click", () => step(1));
fan.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  step(event.key === "ArrowRight" ? 1 : -1);
  cards[active].focus({ preventScroll: true });
});
let start;
let suppressClick = false;
fan.addEventListener("pointerdown", (event) => {
  if (!event.isPrimary) return;
  start = { x: event.clientX, y: event.clientY };
  suppressClick = false;
});
fan.addEventListener("pointercancel", () => {
  start = null;
});
fan.addEventListener("pointerup", (event) => {
  if (!start || !event.isPrimary) return;
  const dx = event.clientX - start.x;
  const dy = event.clientY - start.y;
  start = null;
  if (Math.abs(dx) <= Math.max(45, Math.abs(dy))) return;
  suppressClick = true;
  step(dx < 0 ? 1 : -1);
});
fan.addEventListener(
  "click",
  (event) => {
    if (!suppressClick || event.detail === 0) return;
    event.stopImmediatePropagation();
    suppressClick = false;
  },
  true,
);
mobile.addEventListener("change", () => selectCard(active));
selectCard(active);

const dialog = qs(".detail-dialog");
function showDetail(label, title, copy) {
  qs(".dialog-eyebrow").textContent = label;
  qs(".dialog-title").textContent = title;
  qs(".dialog-copy").textContent = copy;
  dialog.showModal();
}
qs(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  const rect = dialog.getBoundingClientRect();
  if (
    event.target === dialog &&
    (event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom)
  )
    dialog.close();
});

const menu = qs(".mobile-nav");
const toggle = qs(".menu-toggle");
function setMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Chiudi menu" : "Apri menu");
}
toggle.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("click", (event) => {
  if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target))
    setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia("(max-width: 1100px)").addEventListener("change", () => setMenu(false));

const motion = matchMedia("(prefers-reduced-motion: reduce)");
const reveal = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!motion.matches)
        entry.target.animate(
          [
            { opacity: 0, translate: "0 20px" },
            { opacity: 1, translate: "0 0" },
          ],
          {
            duration: 650,
            easing: "ease-out",
            delay: Number(entry.target.dataset.delay || 0),
            fill: "backwards",
          },
        );
      reveal.unobserve(entry.target);
    }
  },
  { threshold: 0.08 },
);
qsa(".implant-notes article").forEach((item, i) => (item.dataset.delay = i * 150));
qsa(
  ".section-heading,.card-fan,.technology-copy,.technology-visual,.implant-notes article,.person,.visit-intro,.visit-steps,.contact-panel",
).forEach((item) => reveal.observe(item));
const hero = qs(".hero");
const implant = qs(".technology");
let scheduled = false;
function updateParallax() {
  scheduled = false;
  for (const [section, limit] of [
    [hero, mobile.matches ? 10 : 24],
    [implant, mobile.matches ? 8 : 16],
  ]) {
    const rect = section.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -rect.top / rect.height));
    section.style.setProperty(
      "--drift",
      (motion.matches ? 0 : progress * limit) + "px",
    );
  }
}
function scheduleParallax() {
  if (scheduled || motion.matches) return;
  scheduled = true;
  requestAnimationFrame(updateParallax);
}
addEventListener("scroll", scheduleParallax, { passive: true });
motion.addEventListener("change", updateParallax);
updateParallax();
