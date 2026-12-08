import { flushSync } from "react-dom";

/**
 * Section order, top to bottom, exactly as the sidebar renders it. The page
 * transition derives its travel direction from this list, so the animation
 * describes where the destination sits relative to the current page instead of
 * always playing the same generic fade.
 */
const SECTION_ORDER = ["home", "documents", "chat", "flashcards", "review", "calendar", "analytics"];

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

// One swap at a time: a second navigation that lands mid-transition updates the
// page immediately instead of stacking two snapshot animations on top of each
// other (which would leave the older snapshot covering the newer page).
let swapping = false;

export function pageTransitionsSupported() {
  return typeof document !== "undefined" && typeof document.startViewTransition === "function";
}

/**
 * "down" means the destination sits lower in the sidebar than the current page,
 * so the content has to travel up the screen (like scrolling further down a
 * list). "up" is the reverse. Unknown sections fall back to "down" so a section
 * added later still gets a direction.
 */
export function directionBetween(previousSection, nextSection) {
  const previousIndex = SECTION_ORDER.indexOf(previousSection);
  const nextIndex = SECTION_ORDER.indexOf(nextSection);
  if (previousIndex === -1 || nextIndex === -1) return "down";
  return nextIndex >= previousIndex ? "down" : "up";
}

/**
 * Swap sections with the directional transition when the browser can run one.
 * `commit` performs the React update; it is wrapped in flushSync so the browser's
 * "new" snapshot already contains the arriving page instead of a blank frame.
 *
 * The direction is published on <html> before the transition starts, because the
 * stylesheet picks its keyframes from that attribute while the snapshots are
 * being animated. Browsers without View Transitions commit immediately and let
 * the CSS entrance animation run in the same direction.
 */
export function switchPage(nextSection, previousSection, commit) {
  if (typeof document === "undefined") {
    commit();
    return;
  }

  const root = document.documentElement;
  const direction = directionBetween(previousSection, nextSection);
  const reduceMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;

  if (!pageTransitionsSupported() || reduceMotion) {
    // The CSS entrance animation reads this to choose its direction.
    root.dataset.navDirection = direction;
    commit();
    return;
  }

  // A swap that is already in flight keeps its direction; changing the attribute
  // now would restart its keyframes halfway through. The state change still lands
  // immediately and becomes visible when the running transition ends.
  if (swapping) {
    commit();
    return;
  }

  // The stylesheet picks its keyframes from this attribute while the snapshots
  // are being animated, so it has to be set before the transition starts.
  root.dataset.navDirection = direction;

  swapping = true;
  let transition;
  try {
    transition = document.startViewTransition(() => {
      flushSync(commit);
    });
  } catch {
    // A transition can be refused (for example while the tab is hidden); the
    // page still has to change, so fall back to the plain update.
    swapping = false;
    commit();
    return;
  }

  transition.finished.finally(() => {
    swapping = false;
    // Leave the attribute alone if a newer swap already claimed it.
    if (root.dataset.navDirection === direction) {
      delete root.dataset.navDirection;
    }
  });
}

// Lets the stylesheet know whether the snapshot animation or the plain entrance
// is in charge. Checked once: the API does not appear or disappear at runtime.
if (pageTransitionsSupported()) {
  document.documentElement.classList.add("vt-capable");
}
