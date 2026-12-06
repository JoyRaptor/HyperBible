import { sanitizeHTMLToDom } from "obsidian";

/**
 * Replaces an element's children with markup, passed through Obsidian's sanitizer.
 * Used for the plugin's own SVG icons and small templates; nothing user-written is
 * ever inserted as HTML, but sanitizing keeps that true by construction.
 */
export function setHtml(el: Element, html: string): void {
  el.empty();
  if (html) el.appendChild(sanitizeHTMLToDom(html));
}

/**
 * Lets the keyboard reach a clickable element that isn't a <button>: Tab focuses it and Enter or
 * Space activates it (by default the same as a click). Mouse and touch behavior is unchanged.
 */
export function makeKeyboardClickable(el: HTMLElement, activate: () => void = () => el.click()): void {
  el.tabIndex = 0;
  el.setAttribute("role", "button");
  el.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.target !== el || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    activate();
  });
}

/**
 * Long-press: `handler` runs after the pointer is held still for `ms`. Moving more than a few pixels
 * cancels it, so swipes (verse to verse) and scrolling are unaffected. The click that follows a
 * long-press is swallowed, and any text the press selected is cleared.
 */
export function onLongPress(el: HTMLElement, handler: () => void, ms = 550): void {
  let timer: number | null = null;
  let startX = 0, startY = 0, fired = false;
  const cancel = () => { if (timer !== null) { window.clearTimeout(timer); timer = null; } };
  el.addEventListener("pointerdown", (e: PointerEvent) => {
    if (e.button !== 0) return;
    fired = false; startX = e.clientX; startY = e.clientY;
    cancel();
    timer = window.setTimeout(() => {
      timer = null; fired = true;
      window.getSelection()?.removeAllRanges();
      handler();
    }, ms);
  });
  el.addEventListener("pointermove", (e: PointerEvent) => {
    if (timer !== null && Math.hypot(e.clientX - startX, e.clientY - startY) > 8) cancel();
  });
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(type, cancel);
  el.addEventListener("click", (e) => { if (fired) { fired = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  el.addEventListener("contextmenu", (e) => { if (fired) e.preventDefault(); });
}
