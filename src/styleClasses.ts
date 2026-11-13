import { FIXED_STYLES } from "./fixedStyles";

/**
 * Fixed style values live in styles.css, one class per property and value
 * (`:is(.ss-s-display__none, #ss-fixed#ss-fixed) { display: none; }`), so the code switches classes
 * instead of writing literal inline styles. The ID-level specificity gives a class the priority an
 * inline style had: it beats ordinary rules, while animations and `!important` rules still win.
 *
 * Every write to one of those properties goes through these helpers, which keeps the cascade the
 * same as it was with inline styles: before a computed value or a removal is written inline, the
 * element's fixed classes are turned back into the inline styles they stand for.
 */
const applied = new WeakMap<Element, Map<string, string>>(); // element -> property -> class, in order applied

type Target = Element | null | undefined;
const css = (el: Element) => (el as HTMLElement).style;

/** Longhands that a shorthand resets (only the shorthands the plugin uses). */
function resets(shorthand: string, prop: string): boolean {
  if (shorthand === "inset") return prop === "top" || prop === "right" || prop === "bottom" || prop === "left";
  if (shorthand === "flex") return prop === "flex-grow" || prop === "flex-shrink" || prop === "flex-basis";
  if (shorthand === "border" && prop === "border-radius") return false;
  return prop.startsWith(shorthand + "-");
}

/** Applies a fixed value: `fixStyle(el, "ss-s-display__none")`. */
export function fixStyle(el: Target, cls: string): void {
  if (!el) return;
  const def = FIXED_STYLES[cls];
  if (!def) throw new Error(`ScriptureScribe: unknown style class ${cls}`);
  const prop = def[0];
  let map = applied.get(el);
  if (!map) applied.set(el, map = new Map());
  for (const [p, c] of [...map]) {
    if (p === prop || resets(prop, p)) { el.classList.remove(c); map.delete(p); }
  }
  css(el).removeProperty(prop); // also drops inline longhands when prop is a shorthand
  el.classList.add(cls);
  map.set(prop, cls);
}

/** Replaces the element's whole inline style with fixed values (was `style.cssText = "…"`). */
export function setFixedStyles(el: Target, ...classes: string[]): void {
  if (!el) return;
  dropClasses(el);
  css(el).cssText = "";
  for (const cls of classes) fixStyle(el, cls);
}

/** Writes a computed value inline (was `style.prop = value`). */
export function setStyle(el: Target, prop: string, value: string | number | null | undefined): void {
  if (!el) return;
  materialize(el);
  if (value === null || value === undefined || value === "") css(el).removeProperty(prop);
  else css(el).setProperty(prop, String(value));
}

/** Removes a property's value, fixed or inline (was `style.prop = ""`). */
export function clearStyle(el: Target, prop: string): void {
  if (!el) return;
  materialize(el);
  css(el).removeProperty(prop);
}

/** Replaces the element's whole inline style (was `style.cssText = value`). */
export function setStyleText(el: Target, text: string): void {
  if (!el) return;
  dropClasses(el);
  css(el).cssText = text;
}

/** Reads a property's current value, fixed or inline (was `style.prop`). */
export function styleOf(el: Target, prop: string): string {
  if (!el) return "";
  const cls = applied.get(el)?.get(prop);
  return cls ? FIXED_STYLES[cls][1] : css(el).getPropertyValue(prop);
}

function dropClasses(el: Element): void {
  const map = applied.get(el);
  if (!map) return;
  for (const cls of map.values()) el.classList.remove(cls);
  applied.delete(el);
}

/** Turns the element's fixed classes back into the inline styles they stand for, in the order applied. */
function materialize(el: Element): void {
  const map = applied.get(el);
  if (!map) return;
  applied.delete(el);
  for (const cls of map.values()) {
    el.classList.remove(cls);
    const [prop, value] = FIXED_STYLES[cls];
    css(el).setProperty(prop, value);
  }
}
