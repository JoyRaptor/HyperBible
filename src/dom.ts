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
