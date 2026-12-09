/**
 * The store's one authored moment: adding a product throws its packshot into the basket. A copy
 * of the product art leaves the card, rises, drops into whichever basket is on screen (the phone's
 * basket bar, the «Tu cesta» panel, or the header button), and the basket answers with a bump.
 * Pure decoration over a state change that is already visible, so it never blocks or delays the
 * add; with reduced motion only the basket's acknowledgement remains, as a fade.
 */

/** Baskets in order of preference: the one nearest the thumb or the eye wins. */
const TARGETS = ['bar', 'panel', 'header'].map((name) => `[data-basket-target="${name}"]`);

const FLIGHT = 620;

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function onScreen(rect: DOMRect) {
  return rect.width > 0 && rect.bottom > 0 && rect.top < innerHeight && rect.left < innerWidth;
}

/**
 * Where `element` rests once the bottom bar holding it has slid in: its box without the bar's
 * current translation. The phone's basket bar mounts with the first product and rises in while
 * the product is already flying, so the flight aims at where the bar is going, not where it is.
 */
function restingRect(element: HTMLElement): DOMRect {
  const rect = element.getBoundingClientRect();
  const bar = element.closest<HTMLElement>('[data-order-bar]');
  const transform = bar ? getComputedStyle(bar).transform : 'none';
  if (transform === 'none') return rect;
  const { m41, m42 } = new DOMMatrixReadOnly(transform);
  return new DOMRect(rect.x - m41, rect.y - m42, rect.width, rect.height);
}

function visibleBasket(): HTMLElement | null {
  for (const selector of TARGETS) {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      if (onScreen(restingRect(element))) return element;
    }
  }
  return null;
}

/**
 * The basket says «got it»: a short swell, or a fade with reduced motion. `delay` lets the flight
 * schedule it for its landing, so the whole moment is one timeline started by the click.
 */
export function bumpBasket(target: HTMLElement | null = visibleBasket(), delay = 0) {
  if (!target) return;
  if (reducedMotion()) {
    target.animate([{ opacity: 0.5 }, { opacity: 1 }], { duration: 200, delay });
    return;
  }
  target.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.14)', offset: 0.3 },
      { transform: 'scale(1)' },
    ],
    { duration: 360, delay, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
  );
}

/**
 * Throws a copy of `source` (the product's art) into the visible basket, then bumps it. Called
 * from the click that adds the product, it waits one frame: React has then rendered the add, so
 * the phone's basket bar, which mounts with the first product, is there to be aimed at.
 */
export function flyToBasket(source: Element | null | undefined) {
  requestAnimationFrame(() => throwInto(source));
}

function throwInto(source: Element | null | undefined) {
  const target = visibleBasket();
  if (!target) return;
  const from = source?.getBoundingClientRect();
  if (!source || !from || !onScreen(from) || reducedMotion()) {
    bumpBasket(target);
    return;
  }
  const to = restingRect(target);

  const ghost = source.cloneNode(true) as HTMLElement;
  ghost.removeAttribute('class');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
    objectFit: 'contain',
    // The product page's art carries its small version as a loading placeholder; without its
    // classes that background would tile behind the ghost.
    backgroundImage: 'none',
    zIndex: '60',
    pointerEvents: 'none',
    willChange: 'transform',
  });
  document.body.appendChild(ghost);

  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const scale = (Math.min(to.width, to.height) * 0.7) / Math.max(from.width, from.height);
  // The peak of the throw: above both ends, but never off the top of the screen.
  const centerY = from.top + from.height / 2;
  const peak = Math.max(Math.min(0, dy) - Math.min(140, 48 + Math.abs(dy) * 0.25), 24 - centerY);

  const flight = ghost.animate(
    [
      {
        transform: 'translate(0, 0) scale(1) rotate(0deg)',
        easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)',
      },
      {
        transform: `translate(${dx * 0.55}px, ${peak}px) scale(${(1 + scale) / 2}) rotate(-8deg)`,
        offset: 0.45,
        easing: 'cubic-bezier(0.55, 0, 0.85, 0.35)',
      },
      { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(0deg)`, opacity: 0.6 },
    ],
    { duration: FLIGHT, fill: 'forwards' },
  );
  bumpBasket(target, FLIGHT - 60);
  const remove = () => ghost.remove();
  flight.addEventListener('finish', remove);
  flight.addEventListener('cancel', remove);
}
