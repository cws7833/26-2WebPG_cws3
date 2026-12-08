const poster = document.querySelector(".poster");
const shuttle = poster.querySelector(".shuttle");
const station = poster.querySelector(".station");
const info = station.querySelector(".planet-info");
const images = station.querySelectorAll(".planet-image");
const stops = poster.querySelectorAll(".route li");
const planets = [
  { order: "첫", summary: "태양을 한 바퀴 도는 데\n단 88일이 걸리는 행성" },
  {
    order: "두",
    summary: "두꺼운 대기가 열을 가둬\n태양계에서 가장 뜨거운 행성",
  },
  { order: "세", summary: "푸른 바다가 표면의\n약 70%를 덮고 있는 행성" },
  { order: "네", summary: "흙 속의 산화철 때문에\n붉게 보이는 행성" },
  { order: "다섯", summary: "태양계에서 가장 큰 행성" },
  { order: "여섯", summary: "수많은 얼음 조각이\n넓은 고리를 이룬 행성" },
  { order: "일곱", summary: "자전축이 옆으로 누운 행성" },
  { order: "여덟", summary: "태양을 한 바퀴 도는 데\n약 165년이 걸리는 행성" },
];
let current = -1;
let lastPosition = 0;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function renderPosition(position) {
  const direction = Math.sign(position - lastPosition);
  lastPosition = position;
  const index = Math.round(position);
  sky.style.transform = `translateY(${position * 60}cqw)`;
  images.forEach((image, i) => {
    const offset = position - i;
    image.hidden = reducedMotion.matches ? i !== index : Math.abs(offset) >= 1;
    if (image.hidden) return;
    const angle = 24 + offset * 64;
    image.style.transform = reducedMotion.matches
      ? "none"
      : `translate(-50.245cqw, -22.371cqw) rotate(${angle}deg) translateX(55cqw) rotate(${-angle}deg)`;
  });

  if (current !== index) {
    if (current >= 0) stops[current].removeAttribute("aria-current");
    stops[index].setAttribute("aria-current", "step");
    current = index;
    info.querySelector(".station-caption").textContent =
      `태양계 순환선 ${planets[index].order} 번째 정차역`;
    info.querySelector("h2").textContent = stops[index].textContent;
    info.querySelector(".planet-summary").textContent = planets[index].summary;
  }
  const offset = position - index;
  const hidden = reducedMotion.matches
    ? 0
    : Math.min(1, Math.abs(offset) * 2.5);
  info.style.opacity = 1 - hidden;
  if (direction || offset === 0) {
    info.style.clipPath =
      offset * direction > 0 ? `inset(0 ${hidden * 100}% 0 0)` : "none";
  }
}

// The launch site is at the bottom of the journey. Scroll upward to fly outward.
function scrollRange() {
  return (
    document.documentElement.scrollHeight -
    document.documentElement.clientHeight
  );
}

function syncScroll() {
  const fraction = 1 - window.scrollY / Math.max(1, scrollRange());
  const distance = Math.max(0, Math.min(1, fraction)) * (planets.length - 1);
  const stop = Math.floor(distance);
  // Hold the first and last quarter of each leg at their respective stops.
  const t = Math.max(0, Math.min(1, (distance - stop - 0.15) / 0.7));
  renderPosition(stop + t * t * (3 - 2 * t));
}

function scrollToStop(index, smooth = true) {
  window.scrollTo({
    top: scrollRange() * (1 - index / (planets.length - 1)),
    behavior: smooth && !reducedMotion.matches ? "smooth" : "instant",
  });
}
const sky = poster.querySelector(".travel-sky");
const stars = [];
function scatterStars() {
  // Keep the same sky on repeat visits. Only the twinkle timing is random.
  let seed = 20770320;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const field = document.createDocumentFragment();
  while (stars.length < 540) {
    const x = random() * 100;
    const y = random() * 100;
    // The full sky is roughly six times taller than it is wide.
    if (stars.some((star) => Math.hypot(x - star.x, (y - star.y) * 6) < 1.2))
      continue;
    const dot = document.createElement("span");
    dot.className = "sky-star";
    dot.style.left = x + "%";
    dot.style.bottom = y + "%";
    dot.style.width = 0.09 + random() ** 2 * 0.18 + "cqw";
    dot.style.opacity = 0.45 + random() * 0.55;
    dot.style.background = random() < 0.65 ? "#bddaff" : "#ffedc9";
    field.append(dot);
    stars.push({ x, y });
  }
  sky.append(field);
}

shuttle.addEventListener(
  "click",
  () => {
    shuttle.disabled = true;
    scatterStars();
    station.hidden = false;
    renderPosition(0);
    poster.classList.add("departing");
  },
  { once: true },
);

poster.addEventListener("animationend", (event) => {
  if (
    event.target !== station.parentElement ||
    event.animationName !== "reach-mercury"
  )
    return;

  planets.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = stops[index].textContent;
    button.addEventListener("click", () => scrollToStop(index));
    stops[index].replaceChildren(button);
  });
  poster.setAttribute("aria-labelledby", "station-name");
  poster.classList.add("arrived");
  document.body.classList.add("scroll-journey");
  scrollToStop(0, false);
  window.addEventListener("scroll", syncScroll, { passive: true });
  startTwinkling();
});

function startTwinkling() {
  const spark = document.createElement("span");
  spark.className = "star-glint";
  sky.append(spark);

  function schedule() {
    setTimeout(
      () => {
        if (
          !document.hidden &&
          !matchMedia("(prefers-reduced-motion: reduce)").matches
        ) {
          const view = poster.getBoundingClientRect();
          const bounds = sky.getBoundingClientRect();
          const visible = stars.filter((star) => {
            const y = bounds.bottom - (bounds.height * star.y) / 100;
            return y > view.top && y < view.bottom;
          });
          if (!visible.length) return schedule();
          const star = visible[Math.floor(Math.random() * visible.length)];
          spark.style.left = star.x + "%";
          spark.style.bottom = star.y + "%";
          spark.animate(
            [
              { opacity: 0, scale: 0.3 },
              { opacity: 1, scale: 1 },
              { opacity: 0, scale: 0.3 },
            ],
            { duration: 720, easing: "ease-in-out" },
          );
        }
        schedule();
      },
      1000 + Math.random() * 1000,
    );
  }
  schedule();
}
