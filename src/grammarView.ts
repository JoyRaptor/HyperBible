/**
 * grammarView.ts — draws a word's grammar at the reader's chosen depth. Used by the reading panel
 * and the hover card.
 *
 *   Beginner — everyday words first, each with its grammar name beside it ("it happened, the whole
 *              event at once · tense: Aorist"), so the names are learned by association. Tap any
 *              line for a short explanation.
 *   Learner  — the grammar names with short meanings, plus "why it matters" for the key form.
 *   Scholar  — the compact parsing and the code.
 *
 * A small switch in the box changes the depth on the spot (and remembers it), so a scholar can turn
 * on Beginner to walk a child through a verse.
 */
import { setTooltip } from "obsidian";
import { makeKeyboardClickable } from "./dom";
import {
  readGrammar, keyPart, scholarLine,
  type GrammarLevel, type GrammarReading, type GrammarSegment, type GrammarTerm,
} from "./grammar";

export interface GrammarViewOptions {
  level: GrammarLevel;
  /** English for the word, from the interlinear. */
  gloss?: string;
  /** Show the "why it matters" note (Settings → Teaching notes). */
  showNotes: boolean;
  /** Accent color for terms and markers, and a lighter tint for borders. */
  accent: string;
  tint: string;
  /** Called when the reader changes depth with the in-box switch. */
  onLevelChange?: (level: GrammarLevel) => void;
  /** Called when the code is tapped (the panel opens a grammar search with it). */
  onCodeClick?: (code: string) => void;
}

const LEVELS: { value: GrammarLevel; label: string; tip: string }[] = [
  { value: "beginner", label: "Beginner", tip: "Everyday words, with each grammar name beside them" },
  { value: "learner", label: "Learner", tip: "Grammar names with short meanings, and why the form matters" },
  { value: "scholar", label: "Scholar", tip: "Compact parsing and the code" },
];

const LANGUAGE_NAME = { greek: "Greek", hebrew: "Hebrew", aramaic: "Aramaic" } as const;

/** Renders the grammar box for `code` into `container`. Returns false when the code can't be read. */
export function renderGrammar(container: HTMLElement, code: string, o: GrammarViewOptions): boolean {
  const reading = readGrammar(code, o.gloss);
  if (!reading) return false;
  draw(container, reading, o);
  return true;
}

function draw(container: HTMLElement, r: GrammarReading, o: GrammarViewOptions): void {
  container.empty();
  container.addClass("ss-gram");
  container.setCssProps({ "--ss-gram-accent": o.accent, "--ss-gram-tint": o.tint });

  // ── Top: language and the depth switch ──
  const top = container.createDiv({ cls: "ss-gram-top" });
  top.createSpan({ cls: "ss-gram-lang", text: LANGUAGE_NAME[r.language] });
  const levels = top.createDiv({ cls: "ss-gram-levels" });
  levels.setAttribute("role", "group");
  levels.setAttribute("aria-label", "Grammar depth");
  for (const l of LEVELS) {
    const b = levels.createEl("button", { text: l.label, cls: l.value === o.level ? "is-on" : "" });
    setTooltip(b, l.tip);
    b.setAttribute("aria-pressed", String(l.value === o.level));
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      if (l.value === o.level) return;
      o.onLevelChange?.(l.value);
      draw(container, r, { ...o, level: l.value });
    });
  }

  if (o.level === "scholar") drawScholar(container, r, o);
  else if (o.level === "learner") drawLearner(container, r, o);
  else drawBeginner(container, r);
}

// ── Beginner ─────────────────────────────────────────────────────────────────

const ROLE_NOTE: Record<GrammarSegment["role"], string> = {
  front: "joined to the front of the word",
  main: "",
  end: "joined to the end of the word",
  joined: "two words written as one",
};

function drawBeginner(container: HTMLElement, r: GrammarReading): void {
  const multi = r.segments.length > 1;
  for (const seg of r.segments) {
    const block = container.createDiv({ cls: "ss-gram-seg" });
    const [pos, ...rest] = seg.parts;
    if (pos) {
      // "“beginning” is a naming word   part of speech: Noun"
      const subject = seg.gloss ? `“${seg.gloss}”` : multi ? "This part" : "This word";
      learnRow(block, pos, `${subject} is ${pos.plain}`, "ss-gram-headline");
      if (multi && ROLE_NOTE[seg.role]) block.createDiv({ cls: "ss-gram-role", text: ROLE_NOTE[seg.role] });
    }
    for (const part of rest) learnRow(block, part, part.plain);
  }
  container.createDiv({ cls: "ss-gram-hint", text: "Tap any line to learn what it means." });
}

// ── Learner ──────────────────────────────────────────────────────────────────

function drawLearner(container: HTMLElement, r: GrammarReading, o: GrammarViewOptions): void {
  for (const seg of r.segments) {
    const block = container.createDiv({ cls: "ss-gram-seg" });
    if (r.segments.length > 1) {
      block.createDiv({ cls: "ss-gram-seg-hdr", text: seg.gloss ? `“${seg.gloss}”` : ROLE_NOTE[seg.role] || "word" });
    }
    for (const part of seg.parts) learnRow(block, part, part.short, undefined, true);
  }
  const key = keyPart(r);
  if (key && o.showNotes) {
    const why = container.createDiv({ cls: "ss-gram-why" });
    why.createSpan({ cls: "ss-gram-why-label", text: `Why it matters · ${key.term}` });
    why.createDiv({ text: key.learn });
  }
  codeLine(container, r, o);
}

// ── Scholar ──────────────────────────────────────────────────────────────────

function drawScholar(container: HTMLElement, r: GrammarReading, o: GrammarViewOptions): void {
  container.createDiv({ cls: "ss-gram-line", text: scholarLine(r) });
  codeLine(container, r, o);
}

// ── Pieces ───────────────────────────────────────────────────────────────────

/**
 * One line: the words for this level, with the grammar name beside them (beginner), or the name
 * first (learner). Tapping it opens the fuller explanation underneath.
 */
function learnRow(parent: HTMLElement, part: GrammarTerm, text: string, extraCls?: string, termFirst = false): void {
  const row = parent.createDiv({ cls: ["ss-gram-row", extraCls ?? "", termFirst ? "is-term-first" : ""].filter(Boolean) });
  row.setAttribute("aria-expanded", "false");
  const badge = createSpan({ cls: "ss-gram-badge" });
  badge.createSpan({ cls: "ss-gram-kind", text: part.kind });
  badge.createSpan({ cls: "ss-gram-term", text: part.term });
  const words = createSpan({ cls: "ss-gram-words", text });
  if (termFirst) { row.append(badge, words); } else { row.append(words, badge); }

  let learn: HTMLElement | null = null;
  row.addEventListener("click", (e) => {
    e.stopPropagation();
    if (learn) { learn.remove(); learn = null; row.setAttribute("aria-expanded", "false"); return; }
    learn = createDiv({ cls: "ss-gram-learn", text: part.learn });
    row.after(learn);
    row.setAttribute("aria-expanded", "true");
  });
  makeKeyboardClickable(row);
}

function codeLine(container: HTMLElement, r: GrammarReading, o: GrammarViewOptions): void {
  const code = container.createDiv({ cls: "ss-gram-code", text: r.code });
  if (o.onCodeClick) {
    code.addClass("is-link");
    setTooltip(code, "Search every verse with this grammar code");
    code.addEventListener("click", (e) => { e.stopPropagation(); o.onCodeClick?.(r.code); });
    makeKeyboardClickable(code);
  }
}
