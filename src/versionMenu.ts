import { fixStyle, setFixedStyles, clearStyle, setStyleText } from "./styleClasses";
import { TRANSLATIONS, EXTERNAL_TRANSLATIONS, VERSION_CODES } from "./settings";
import { ScriptureRef, refToUrlParam } from "./parser";

/**
 * The translation menu shared by the tooltip and the reading panel. Only translations that really
 * load can be chosen; copyrighted ones (ESV, NIV, TLV…) are links that open the passage on
 * BibleGateway in the browser, since no free source may serve their text.
 */
export function fillVersionMenu(
  dd: HTMLElement,
  current: string,
  onPick: (id: string) => void,
  currentRef: () => ScriptureRef | null,
): void {
  dd.empty();
  fixStyle(dd, "ss-s-max-height__60vh");
  fixStyle(dd, "ss-s-overflow-y__auto");
  fixStyle(dd, "ss-s-min-width__210px");

  const heading = (text: string) => {
    const h = dd.createDiv({ text });
    setFixedStyles(h, "ss-s-padding__7px-12px-3px", "ss-s-font-size__9px", "ss-s-font-weight__800", "ss-s-letter-spacing__08em", "ss-s-text-transform__uppercase", "ss-s-color__var-text-faint");
  };
  const item = (id: string, sub: string, selected: boolean, onClick: () => void, title = "") => {
    const row = dd.createDiv();
    setStyleText(row, `display:flex; align-items:baseline; gap:8px; padding:6px 12px; cursor:pointer; font-size:calc(12px * var(--ss-ui-scale, 1));
      color:var(--text-normal); ${selected ? "font-weight:700; background:var(--background-modifier-hover);" : ""}`);
    setFixedStyles(row.createSpan({ text: id }), "ss-s-min-width__44px");
    setFixedStyles(row.createSpan({ text: sub }), "ss-s-font-size__10-5px", "ss-s-color__var-text-muted", "ss-s-white-space__nowrap");
    if (title) row.title = title;
    row.addEventListener("mouseenter", () => { if (!selected) fixStyle(row, "ss-s-background__var-background-modif-e505cc"); });
    row.addEventListener("mouseleave", () => { if (!selected) clearStyle(row, "background"); });
    row.addEventListener("click", e => { e.stopPropagation(); onClick(); });
  };

  heading("Built in · offline");
  for (const t of TRANSLATIONS.filter(t => !t.api)) {
    item(t.id, t.note ? `${t.name} · ${t.note}` : t.name, t.id === current, () => onPick(t.id));
  }
  heading("Online · public domain");
  for (const t of TRANSLATIONS.filter(t => t.api)) {
    item(t.id, t.note ? `${t.name} · ${t.note}` : t.name, t.id === current, () => onPick(t.id),
      "Loaded from bible-api.com. Needs internet; if it can't load, the KJV is shown and labelled as KJV.");
  }
  heading("Open on BibleGateway ↗");
  for (const id of EXTERNAL_TRANSLATIONS) {
    item(id, "copyrighted · opens in browser", false, () => {
      const ref = currentRef();
      const search = ref ? refToUrlParam(ref) : "John+3%3A16";
      window.open(`https://www.biblegateway.com/passage/?search=${search}&version=${VERSION_CODES[id] ?? id}`, "_blank", "noopener");
      fixStyle(dd, "ss-s-display__none");
    }, `${id} is copyrighted, so ScriptureScribe can't display it. Opens this passage on biblegateway.com.`);
  }
}
