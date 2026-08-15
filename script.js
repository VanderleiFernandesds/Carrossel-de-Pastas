const carousel = document.querySelector(".carousel");
const track = document.querySelector(".carousel-track");
const cards = Array.from(document.querySelectorAll(".stack-card"));
const prevBtn = document.querySelector(".carousel-arrow--prev");
const nextBtn = document.querySelector(".carousel-arrow--next");
const dots = Array.from(document.querySelectorAll(".dot"));

const total = cards.length;

// `order` holds each card's data-index from front (position 0, the
// highlighted one) to back (last position). Whenever the highlighted card
// changes, the old front card is sent to the end of this queue.
let order = cards.map((card) => Number(card.dataset.index));

function playSheetAnimation(card) {
  const sheet = card.querySelector(".sheet");
  sheet.style.animation = "none";
  sheet.offsetHeight; // force reflow so the animation can restart
  sheet.style.animation = "sheet-out 0.5s ease-in-out forwards";
}

function render() {
  cards.forEach((card) => {
    const cardIndex = Number(card.dataset.index);
    const offset = order.indexOf(cardIndex);
    const isActive = offset === 0;

    card.style.setProperty("--offset", offset);
    card.style.setProperty("--abs-offset", offset);
    card.classList.toggle("is-active", isActive);
    card.classList.toggle("is-far", offset >= total);
    card.setAttribute("aria-hidden", isActive ? "false" : "true");
    card.tabIndex = isActive ? 0 : -1;
  });

  dots.forEach((dot, index) => {
    const isActive = index === order[0];
    dot.classList.toggle("is-active", isActive);
    dot.setAttribute("aria-selected", String(isActive));
  });
}

function goTo(cardIndex, { animateSheet = true } = {}) {
  if (cardIndex === order[0]) return;
  const oldFront = order[0];
  // Send the previously highlighted card to the back of the queue and
  // bring the newly selected one to the front, keeping everyone else's
  // relative order untouched.
  order = [cardIndex, ...order.filter((i) => i !== cardIndex && i !== oldFront), oldFront];
  render();
  if (animateSheet) playSheetAnimation(cards[cardIndex]);
}

function next() {
  goTo(order[1]);
}

function prev() {
  goTo(order[order.length - 1]);
}

prevBtn.addEventListener("click", prev);
nextBtn.addEventListener("click", next);

cards.forEach((card) => {
  card.addEventListener("click", () => {
    const index = Number(card.dataset.index);
    goTo(index);
  });
});

dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    goTo(Number(dot.dataset.index));
  });
});

function handleCarouselKeydown(event) {
  const targetTag = event.target?.tagName;
  const isEditableField =
    targetTag === "INPUT" || targetTag === "TEXTAREA" || targetTag === "SELECT";
  const isRight = event.key === "ArrowRight" || event.code === "ArrowRight";
  const isLeft = event.key === "ArrowLeft" || event.code === "ArrowLeft";

  if (isEditableField || (!isRight && !isLeft)) return;

  event.preventDefault();
  event.stopPropagation();

  if (isRight) {
    next();
  } else if (isLeft) {
    prev();
  }
}

document.addEventListener("keydown", handleCarouselKeydown, true);
window.addEventListener("keydown", handleCarouselKeydown, true);
carousel.addEventListener("keydown", handleCarouselKeydown, true);

// Swipe / drag support
const DRAG_THRESHOLD = 50;
let pointerId = null;
let startX = 0;

track.addEventListener("pointerdown", (event) => {
  pointerId = event.pointerId;
  startX = event.clientX;
  track.setPointerCapture(pointerId);
});

track.addEventListener("pointerup", (event) => {
  if (pointerId === null) return;
  const deltaX = event.clientX - startX;
  if (deltaX > DRAG_THRESHOLD) {
    prev();
  } else if (deltaX < -DRAG_THRESHOLD) {
    next();
  }
  track.releasePointerCapture(pointerId);
  pointerId = null;
});

track.addEventListener("pointercancel", () => {
  pointerId = null;
});

render();
