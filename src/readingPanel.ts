import { fixStyle, setFixedStyles, clearStyle, setStyle, setStyleText, styleOf } from "./styleClasses";
import { setHtml, makeKeyboardClickable, onLongPress } from "./dom";
import { expandRef } from "./parser";
import { mapToHebrew } from "./versification";
import { renderPassage } from "./textFormatting";
import { ItemView, WorkspaceLeaf, Editor, App, MarkdownView, Notice, setIcon, setTooltip } from "obsidian";
import { ScriptureRef, refToString, parseScriptureRefs } from "./parser";
import { ensureKJVData, getScripture, getKJVData, sourceLabel } from "./fetcher";
import { fillVersionMenu } from "./versionMenu";
import { fetchInterlinear, fetchStrongsDefinition, InterlinearWord, getGreekData, getHebrewData, getLXXData, OT_BOOKS } from "./interlinear";
import { HyperbibleSettings } from "./settings";
import { getEmbeddingSource } from "./semanticSearch";
import { buildSimpleDefinition, buildSimpleDom, buildAdvancedDefinition, makeSpeakerLink, makeGlobeLink, isDefAdvanced, toggleDefAdvanced, DefCallbacks, setDefPalette } from "./defHelpers";
import { ensureCrossRefData, getCrossRefs, isCrossRefLoaded } from "./crossRefs";
import { ensureSearchIndex, buildSearchIndex, search, isIndexBuilt, SearchResult, getKJVText, morphSearch, isMorphIndexBuilt } from "./searchIndex";
import { renderGrammar } from "./grammarView";
import { findParallelWord } from "./wordBridge";
import { readGrammar, scholarLine, tileLabel } from "./grammar";
import { BibleModeView } from "./bibleMode";
import { BIBLE_BOOKS } from "./bibleData";
import { openBibleSvg, researchBibleSvg, scrollSvg } from "./svgAssets";
import { getIcon } from "./iconRegistry";
import { embedSingleRef, embedAtCursor, getGlobalEmbedStyle, setGlobalEmbedStyle, embedWord } from "./embedEngine";
import { getVerseOfTheDay } from "./verseOfTheDay";
import {
  getNotesForVerse,
  notePathToColor,
  isVaultIndexReady,
  isVaultIndexScanning,
  onVaultIndexReady,
} from "./vaultIndex";
import {
  BookPalette,
  getBookPalette,
  getRefBookColor,
  getRefBookPalette,
  contrastSafeText,
  contrastSafePalette,
  textOnVividFor,
  DEFAULT_PALETTE,
} from "./bookColorUtils";

export const READING_PANEL_VIEW_TYPE = "scripture-scribe-panel";

// ── Navigation entry types ────────────────────────────────────────────────────
type NavEntry =
  | { type: "research"; ref: ScriptureRef }
  | { type: "search";   query: string; scrollTop?: number }
  | { type: "bible";    ref?: ScriptureRef };

// ── Colour palette — instance-derived from bookColorUtils ────────────────────
// (P/PL/PM/PD are now instance properties on ScriptureReadingPanel)

// ── SVG spinner ───────────────────────────────────────────────────────────────
function spinnerSVG(): string {
  return `
    <svg width="36" height="36" viewBox="0 0 36 36"
         xmlns="http://www.w3.org/2000/svg" style="display:block;margin:18px auto;">
      <circle cx="18" cy="18" r="14"
              fill="none" stroke="${DEFAULT_PALETTE.mid}" stroke-width="3" opacity="0.3"/>
      <circle cx="18" cy="18" r="14"
              fill="none" stroke="${DEFAULT_PALETTE.base}" stroke-width="3"
              stroke-dasharray="22 66" stroke-linecap="round"
              transform-origin="18 18">
        <animateTransform attributeName="transform" type="rotate"
          from="0" to="360" dur="0.9s" repeatCount="indefinite"/>
      </circle>
    </svg>`;
}

// ── Skeleton word card ────────────────────────────────────────────────────────
function skeletonCard(): HTMLElement {
  const card = document.createElement("div");
  setFixedStyles(card, "ss-s-border-radius__6px", "ss-s-padding__8px-6px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-background__var-background-secondary", "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__5px");
  for (const h of ["10px", "14px", "8px"]) {
    const bar = document.createElement("div");
    setStyleText(bar, `
      height:${h}; border-radius:3px;
      background:var(--background-modifier-border);
      animation:ss-shimmer 1.4s ease-in-out infinite;
    `);
    card.appendChild(bar);
  }
  return card;
}


// ── Main class ────────────────────────────────────────────────────────────────

export class ScriptureReadingPanel extends ItemView {
  settings: HyperbibleSettings;
  private onSaveSettings: () => Promise<void>;

  private currentRef: ScriptureRef | null = null;
  private currentEditor: Editor | null = null;
  private loadingSeq = 0;

  // ── Unified navigation history ─────────────────────────────────────────────
  // Tracks every navigation across Research mode, Bible mode, and Search mode.
  // Each entry describes the state to restore when the user taps Back.
  private navStack: NavEntry[] = [];
  /** The interlinear words shown in the grid, in card order. */
  private gridWords: InterlinearWord[] = [];
  /** A selected word kept while the interlinear is switched off, to reopen in the next language. */
  private carriedSelection: { word: InterlinearWord; index: number; count: number } | null = null;
  /** The query and scrolling list of the search results on screen, so Back can return to the same spot. */
  private activeSearchQuery = "";
  private searchListEl: HTMLElement | null = null;
  /** Results that share the panel with a verse or the Bible become a tinted section that can collapse. */
  private searchDocked = false;
  private searchCollapsed = false;
  /** Bible mode's search: the magnifier beside the Bible icon, and whether its bar is showing. */
  private bibleSearchBtn: HTMLElement | null = null;
  private bibleSearchVisible = false;
  /** @deprecated kept only so old callers compile — replaced by navStack */
  private get refHistory(): ScriptureRef[] { return []; }

  private backBtn!: HTMLElement;
  private touchActive = false;
  private touchTimer: ReturnType<typeof setTimeout> | null = null;

  // Layout state — "off" | "MT" | "LXX"
  // OT books cycle: off -> MT (Hebrew, א) -> LXX (Greek, α) -> off
  // NT books cycle: off -> NT (Greek, α) -> off
  private interlinearState: "off" | "MT" | "LXX" = "MT";
  /** The icon letter last shown while active — persists while off */
  private lastInterlinearIcon = "\u03b1"; // default alpha
  private activeStrongsCard: HTMLElement | null = null;
  private searchMode = false;
  /** Strong's number to auto-activate after next grid render (set by search click) */
  public pendingStrongsHighlight: string | null = null;
  private searchSort: "canonical" | "reverse" | "score" = "score";

  // Bible mode
  // ── Instance palette (derived from current book) ────────────────────────────
  private P: string = DEFAULT_PALETTE.base;
  private PL: string = DEFAULT_PALETTE.light;
  private PM: string = DEFAULT_PALETTE.mid;
  private PD: string = DEFAULT_PALETTE.dark;
  private PX: string = DEFAULT_PALETTE.textOnLight; // readable accent ON the PL card bg
  private PV: string = DEFAULT_PALETTE.textOnVivid;  // readable text ON the vivid hover fill

  private bibleMode = false;
  private bibleModeView: BibleModeView | null = null;
  private bibleModeEl!: HTMLElement;
  private bibleToggleBtn!: HTMLElement;
  private readerCenterEl!: HTMLElement;
  private bibleCenterEl!: HTMLElement;
  private bibleBookTitleEl!: HTMLElement;
  private bibleChapterNumEl!: HTMLElement;
  private bibleNavCaret!: HTMLElement;

  // Persistent DOM elements (set in onOpen)
  private emptyEl!: HTMLElement;
  private contentWrapEl!: HTMLElement;
  private intToggleBtn!: HTMLElement;
  private refLbl!: HTMLElement;
  private verLabel!: HTMLElement;
  private intSection!: HTMLElement;
  private gridEl!: HTMLElement;
  private sdefEl!: HTMLElement;
  private xrefEl!: HTMLElement;
  private verseSection!: HTMLElement;
  private verseTextEl!: HTMLElement;
  private footEl!: HTMLElement;
  private resultsList!: HTMLElement;
  private emptyState!: HTMLElement;
  private searchPopover: HTMLElement | null = null;

  // ── Morph search panel ────────────────────────────────────────────────────
  private morphPanelEl!: HTMLElement;
  private morphPanelOpen   = false;
  private morphStrongsInput!: HTMLInputElement;
  private morphPatternSelect!: HTMLSelectElement;
  private morphPatternInput!: HTMLInputElement;   // advanced raw code field
  private morphAdvancedMode = false;

  // ── Swipe & Drawer Gestures ──ments
  private searchBarEl!: HTMLElement;
  public searchInput!: HTMLInputElement;
  private searchResultsEl!: HTMLElement;
  // Vault indexing indicator
  private indexingBarEl!: HTMLElement;
  // Backlinks section (research panel)
  private backlinkEl!: HTMLElement;
  private intLbl!: HTMLElement;

  constructor(leaf: WorkspaceLeaf, settings: HyperbibleSettings, onSaveSettings: () => Promise<void>) {
    super(leaf);
    this.settings = settings;
    this.onSaveSettings = onSaveSettings;
  }

  getViewType() { return READING_PANEL_VIEW_TYPE; }
  getDisplayText() { return "Hyperbible"; }
  getIcon() { return "book-open"; }

  // ── Lifecycle ─────────────────────────────────────────────────────────────

  private pendingRef: {ref: ScriptureRef; editor: Editor | null} | null = null;
  private closed = false;
  get isOpen(): boolean { return !this.closed; }
  private resolveReady: (() => void) | null = null;
  readonly ready = new Promise<void>(resolve => { this.resolveReady = resolve; });

  async onOpen(): Promise<void> {
    this.closed = false;
    await ensureKJVData();
    await ensureCrossRefData();
    const root = this.contentEl;
    root.empty();
    setFixedStyles(root, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-height__100", "ss-s-overflow__hidden", "ss-s-font-family__var-font-interface-a-8e53ad", "ss-s-font-size__13px", "ss-s-position__relative");

    this.buildHeader(root);
    this.buildVersionDropdown(root);
    this.buildSearchBar(root);
    this.buildMorphPanel(root);
    this.buildIndexingBar(root);
    this.buildSearchResults(root);
    this.buildEmptyState(root);
    this.buildContentWrap(root);

    // Bible mode container — hidden until activated
    this.bibleModeEl = root.createEl("div");
    setFixedStyles(this.bibleModeEl, "ss-s-display__none", "ss-s-flex__1", "ss-s-overflow__hidden", "ss-s-min-height__0");
    this.resolveReady?.();
    const pending = this.pendingRef; this.pendingRef = null;
    if (pending) void this.setRef(pending.ref, pending.editor);
  }

  async onClose(): Promise<void> {
    this.closed = true;
    this.loadingSeq++;
    this.pendingRef = null;
    this.bibleModeView?.destroy();
    if (this.searchPopover) {
      this.searchPopover.remove();
      this.searchPopover = null;
    }
  }

  // ── Palette management ────────────────────────────────────────────────────

  private updatePalette(): void {
    // Use getRefBookPalette — parses book name → ID → palette internally
    const refStr = this.currentRef
      ? `${this.currentRef.book} ${this.currentRef.chapter}:${this.currentRef.verseStart}`
      : "Genesis 1:1";
    const raw = getRefBookPalette(refStr, this.settings.display?.useBookColors ?? true);
    const pal = contrastSafePalette(raw);
    this.P = pal.base;
    this.PL = pal.light;
    this.PM = pal.mid;
    this.PD = pal.dark;
    this.PX = pal.textOnLight;
    this.PV = pal.textOnVivid;
    // The current book's colors as variables, so open search results, the focus ring and the
    // docked search section recolor when the book changes instead of keeping the old book's colors.
    this.contentEl.setCssProps({
      "--ss-dock-accent": this.P, "--ss-sr-light": this.PL, "--ss-sr-mid": this.PM, "--ss-sr-deep": this.PX,
    });
    setDefPalette(this.P, this.PL, this.PM, this.PD, this.PX);
    if (this.intLbl) setStyle(this.intLbl, "color", this.P);
    // Update button icon/hint when book changes (OT <-> NT transition)
    if (this.intToggleBtn) this.syncToggleBtnStyle();
  }

  /** Called by settingsTab when useBookColors is toggled */
  refreshPalette(): void { this.updatePalette(); }

  // ── Public API ────────────────────────────────────────────────────────────

  /** Focus the search input — called from command palette */
  focusSearch(): void {
    if (this.bibleMode) { this.showBibleSearch(true); return; }
    if (this.searchInput) {
      this.searchInput.focus();
      this.searchInput.select();
    }
  }

  /**
   * Loads today's curated verse into the panel.
   * If the panel already has a reference loaded, this is a no-op unless
   * forceShow is true (used by the command palette action).
   */
  showVerseOfTheDay(forceShow = false): void {
    if (this.currentRef && !forceShow) return; // already showing a verse
    const ref = this.votdRef();
    if (ref) void this.setRef(ref, null);
  }

  /** Today's verse as a parsed reference, so its book name matches the Bible data ("Psalm" → Psalms). */
  private votdRef(): ScriptureRef | null {
    const votd = getVerseOfTheDay(this.settings.verseOfTheDay?.algorithm);
    return parseScriptureRefs(`${votd.book} ${votd.chapter}:${votd.verse}`)[0] ?? null;
  }

  /**
   * Called by main.ts whenever the vault index is updated — initial scan,
   * editor-change debounce, or file save. Refreshes highlights without
   * discarding the current scroll position or re-fetching verse text.
   */
  onVaultIndexReady(): void {
    fixStyle(this.indexingBarEl, "ss-s-display__none");
    if (this.bibleMode && this.bibleModeView) {
      // Light refresh: re-colour existing verse spans in-place
      this.bibleModeView.refreshHighlights();
    } else if (this.currentRef) {
      this.renderBacklinks(this.currentRef);
    }
  }

  async setRef(ref: ScriptureRef, editor: Editor | null, recordHistory = true): Promise<void> {
    try {
      // Guard: DOM may not be ready if setRef is called before onOpen completes
      if (!this.refLbl || !this.contentWrapEl) {
        this.pendingRef = {ref, editor};
        return;
      }

      // If Bible mode is active, navigate the Bible to this ref AND
      // scroll/flash the specific verse.
      if (this.bibleMode && this.bibleModeView) {
        const { BIBLE_BOOKS } = await import("./bibleData");
        const book = BIBLE_BOOKS.find(b => b.name === ref.book);
        if (book) {
          const verseKey = ref.chapterOnly ? undefined : `${ref.book} ${ref.chapter}:${ref.verseStart}`;
          this.bibleModeView.goTo(book.id, ref.chapter, verseKey);
        }
        return;
      }

      // Push current research state onto the nav stack before overwriting
      if (recordHistory && this.currentRef && refToString(this.currentRef) !== refToString(ref)) {
        this.pushNav({ type: "research", ref: this.currentRef });
      }

      this.currentRef = ref;
      this.currentEditor = editor;
      const seq = ++this.loadingSeq;

      // Update accent palette for the new book, then sync every header element
      // that carries book-colour (α button, version pill, back arrow, ref label).
      this.updatePalette();
      this.applyLayout(); // syncs α border / bg / color
      if (this.verLabel) {
        setStyle(this.verLabel, "color", this.PV);
        setStyle(this.verLabel.parentElement, "background", this.P);
      }
      setStyle(this.backBtn, "color", this.P);

      console.debug(`Hyperbible panel: setRef called for "${refToString(ref)}"`);

      this.refLbl.textContent = refToString(ref);
      if (this.intLbl) this.intLbl.title = `Hebrew address: ${refToString(mapToHebrew(ref))}`;
      setStyle(this.refLbl, "color", this.P);

      // Switch empty → content. Open search results stay above it as a collapsible section.
      fixStyle(this.emptyEl, "ss-s-display__none");
      fixStyle(this.contentWrapEl, "ss-s-display__flex");
      if (this.searchMode) this.setSearchDocked(true);

      // Reset state
      this.closeSdef();
      this.activeStrongsCard = null;

      // Loading states
      this.showGridLoading();
      setHtml(this.verseTextEl, spinnerSVG());
      fixStyle(this.verseTextEl, "ss-s-color__var-text-muted");

      // Derive interlinear version from the toggle state, not the version dropdown
      const intVersion = this.interlinearState === "MT"  ? "KJV"
                       : this.interlinearState === "LXX" ? "LXX"
                       : "KJV";
      const intLang    = this.interlinearState === "MT"  ? "hebrew" : "greek";

      // Parallel fetch — only fetch interlinear if the panel is active
      const intPromise = this.interlinearState !== "off"
        ? fetchInterlinear(ref, intLang, intVersion)
        : Promise.resolve([] as InterlinearWord[]);

      const [verse, words] = await Promise.all([
        getScripture(ref, this.settings),
        intPromise,
      ]);

      if (seq !== this.loadingSeq) return;

      // Verse text
      fixStyle(this.verseTextEl, "ss-s-color__var-text-normal");
      this.renderVerseText(this.verseTextEl, verse.formattedText ?? verse.text);
      this.verLabel.textContent = verse.version;

      // Footer
      const srcEl = this.contentEl.querySelector<HTMLElement>(".ss-panel-src")!;
      const offlineEl = this.contentEl.querySelector<HTMLElement>(".ss-panel-offline")!;
      srcEl.textContent = sourceLabel(verse);
      fixStyle(offlineEl, "ss-s-display__none");
      fixStyle(this.footEl, "ss-s-display__flex");

      // Grid — only render if interlinear is active
      if (this.interlinearState !== "off") this.renderGrid(words);

      // Cross-references
      this.renderCrossRefs(ref);

      // Backlinks (vault notes that cite this verse)
      this.renderBacklinks(ref);

    } catch (err) {
      console.error("Hyperbible panel: setRef error", err);
    }
  }

  // ── DOM construction ──────────────────────────────────────────────────────

  private buildSearchBar(root: HTMLElement): void {
    this.searchBarEl = root.createEl("div");
    setFixedStyles(this.searchBarEl, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-flex-shrink__0", "ss-s-padding__5px-8px", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f");

    // Pill: darker interior, rounded, contains icon + input
    const pillWrap = this.searchBarEl.createEl("div");
    setFixedStyles(pillWrap, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-flex__1", "ss-s-background__var-background-primary", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__14px", "ss-s-padding__0-10px", "ss-s-height__26px", "ss-s-transition__border-color-0-15s-b-9b45c5");

    // ── Animated search icon ──────────────────────────────────────────────────
    // ── Search icon: magnifier + cycling char overlay ────────────────────────
    // charEl sits ON TOP of the SVG (z-index:2) — no need to see through SVG fill.
    // Screenshot confirmed this approach renders correctly; SVG <text> did not.

    // The lens-pulse animation (.ss-search-animating) is in styles.css.

    const iconEl = pillWrap.createEl("span");
    // position:relative is REQUIRED so charEl's absolute coords anchor to iconEl
    setFixedStyles(iconEl, "ss-s-position__relative", "ss-s-display__inline-flex", "ss-s-align-items__center", "ss-s-flex-shrink__0", "ss-s-margin-right__6px", "ss-s-color__var-text-muted", "ss-s-opacity__0-55");

    // Cycling character — z-index:2 puts it ABOVE the magnifier SVG
    const charEl = iconEl.createEl("span");
    setFixedStyles(charEl, "ss-s-position__absolute", "ss-s-top__1px", "ss-s-left__4px", "ss-s-font-size__8px", "ss-s-font-weight__700", "ss-s-line-height__1", "ss-s-pointer-events__none", "ss-s-z-index__2", "ss-s-user-select__none", "ss-s-opacity__0");
    charEl.textContent = "α";

    // Magnifier SVG underneath (z-index:1)
    const svgEl = iconEl.createEl("span");
    setFixedStyles(svgEl, "ss-s-position__relative", "ss-s-z-index__1", "ss-s-display__block", "ss-s-flex-shrink__0");
    setHtml(svgEl, `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`);

    const SEARCH_CHARS = [
      "α","β","γ","δ","ε","ζ","η","θ","ι","κ","λ","μ","ν","ξ","ο","π","ρ","σ","τ","υ","φ","χ","ψ","ω",
      "א","ב","ג","ד","ה","ו","ז","ח","ט","י","כ","ל","מ","נ","ס","ע","פ","צ","ק","ר","ש","ת",
      "G","H","A","E","I","O","N","S","R","T","L","D","C","M","P",
    ];
    let animFrameId: number | null = null;
    let lastCharTs = 0;
    const CYCLE_MS = 80;

    (this as any)._startSearchAnim = () => {
      if (animFrameId !== null) { cancelAnimationFrame(animFrameId); animFrameId = null; }
      iconEl.classList.add("ss-search-animating");
      setStyle(iconEl, "color", this.P);
      fixStyle(iconEl, "ss-s-opacity__1");
      clearStyle(charEl, "transition");
      setStyle(charEl, "color", this.P);
      fixStyle(charEl, "ss-s-opacity__0-9");
      // First char immediately — visible on the very first frame
      charEl.textContent = SEARCH_CHARS[Math.floor(Math.random() * SEARCH_CHARS.length)];
      lastCharTs = 0;
      const tick = (ts: number) => {
        if (ts - lastCharTs >= CYCLE_MS) {
          charEl.textContent = SEARCH_CHARS[Math.floor(Math.random() * SEARCH_CHARS.length)];
          lastCharTs = ts;
        }
        animFrameId = requestAnimationFrame(tick);
      };
      animFrameId = requestAnimationFrame(tick);
    };

    (this as any)._stopSearchAnim = () => {
      if (animFrameId !== null) { cancelAnimationFrame(animFrameId); animFrameId = null; }
      iconEl.classList.remove("ss-search-animating");
      // Transitions set FIRST, values changed in next rAF — forces two separate paint frames
      fixStyle(iconEl, "ss-s-transition__transform-0-5s-ease-f68c28");
      fixStyle(charEl, "ss-s-transition__opacity-0-25s-ease-out");
      requestAnimationFrame(() => {
        fixStyle(iconEl, "ss-s-color__var-text-muted");
        fixStyle(iconEl, "ss-s-opacity__0-55");
        fixStyle(charEl, "ss-s-opacity__0");
        setTimeout(() => {
          clearStyle(iconEl, "transition");
          clearStyle(charEl, "transition");
          charEl.textContent = "α";
        }, 400);
      });
    };


    this.searchInput = pillWrap.createEl("input");
    this.searchInput.type = "text";
    this.searchInput.placeholder = "G25  H7225  love  ἀγάπη  John 1:1";
    setFixedStyles(this.searchInput, "ss-s-flex__1", "ss-s-height__100", "ss-s-padding__0", "ss-s-background__transparent", "ss-s-border__none", "ss-s-outline__none", "ss-s-box-shadow__none", "ss-s-font-size__12px", "ss-s-color__var-text-normal", "ss-s-webkit-appearance__none", "ss-s-appearance__none");

    // Focus ring on the pill wrapper — background stays dark, only border glows
    this.searchInput.addEventListener("focus", () => {
      setStyle(pillWrap, "border-color", this.P);
      setStyle(pillWrap, "box-shadow", `0 0 0 2px ${this.PM}40`);
    });
    this.searchInput.addEventListener("blur", () => {
      fixStyle(pillWrap, "ss-s-border-color__var-background-modif-790e7b");
      fixStyle(pillWrap, "ss-s-box-shadow__none");
    });
    this.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); void this.runSearch(); }
      if (e.key === "Escape") { e.preventDefault(); this.exitSearch(); }
    });

    // Morph search toggle button — lives outside the pill, right of it
    const morphBtn = this.searchBarEl.createEl("button");
    setTooltip(morphBtn, "Morphological search");
    setFixedStyles(morphBtn, "ss-s-background__none", "ss-s-border__none", "ss-s-box-shadow__none", "ss-s-outline__none", "ss-s-cursor__pointer", "ss-s-font-size__14px", "ss-s-font-weight__700", "ss-s-color__var-text-muted", "ss-s-padding__0-0-0-7px", "ss-s-line-height__1", "ss-s-flex-shrink__0", "ss-s-opacity__55", "ss-s-transition__opacity-0-15s-color-0-15s");
    morphBtn.textContent = "Ω";
    morphBtn.addEventListener("mouseenter", () => { fixStyle(morphBtn, "ss-s-opacity__1"); setStyle(morphBtn, "color", this.P); });
    morphBtn.addEventListener("mouseleave", () => {
      setStyle(morphBtn, "opacity", this.morphPanelOpen ? "1" : ".55");
      setStyle(morphBtn, "color", this.morphPanelOpen ? this.P : "var(--text-muted)");
    });
    morphBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.morphPanelOpen = !this.morphPanelOpen;
      setStyle(this.morphPanelEl, "display", this.morphPanelOpen ? "block" : "none");
      setStyle(morphBtn, "opacity", this.morphPanelOpen ? "1" : ".55");
      setStyle(morphBtn, "color", this.morphPanelOpen ? this.P : "var(--text-muted)");
      if (this.morphPanelOpen) this.morphStrongsInput?.focus();
    });
  }

  private buildMorphPanel(root: HTMLElement): void {
    this.morphPanelEl = root.createEl("div");
    setFixedStyles(this.morphPanelEl, "ss-s-display__none", "ss-s-flex-shrink__0", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-padding__10px-12px-12px");

    // ── Section title row ─────────────────────────────────────────────────
    const titleRow = this.morphPanelEl.createEl("div");
    setFixedStyles(titleRow, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__space-between", "ss-s-margin-bottom__10px");

    const titleLbl = titleRow.createEl("span");
    setFixedStyles(titleLbl, "ss-s-font-size__10px", "ss-s-font-weight__700", "ss-s-letter-spacing__0-05em", "ss-s-text-transform__uppercase", "ss-s-color__var-text-normal");
    titleLbl.textContent = "Grammar Search";

    // Simple / Advanced toggle
    const modeToggle = titleRow.createEl("button");
    modeToggle.textContent = "advanced ▾";
    setFixedStyles(modeToggle, "ss-s-background__none", "ss-s-border__none", "ss-s-box-shadow__none", "ss-s-outline__none", "ss-s-cursor__pointer", "ss-s-font-size__10px", "ss-s-font-weight__600", "ss-s-color__var-text-muted", "ss-s-padding__0", "ss-s-transition__color-0-15s");
    modeToggle.addEventListener("mouseenter", () => setStyle(modeToggle, "color", this.P));
    modeToggle.addEventListener("mouseleave", () => fixStyle(modeToggle, "ss-s-color__var-text-muted"));

    // ── Simple mode ──────────────────────────────────────────────────────
    const simplePane = this.morphPanelEl.createEl("div");

    // Row 1: Root Word
    const row1 = simplePane.createEl("div");
    setFixedStyles(row1, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__4px", "ss-s-margin-bottom__8px");

    const lbl1 = row1.createEl("label");
    lbl1.textContent = "Root Word (Optional)";
    setFixedStyles(lbl1, "ss-s-font-size__10px", "ss-s-color__var-text-muted", "ss-s-font-weight__600");

    this.morphStrongsInput = row1.createEl("input");
    this.morphStrongsInput.type = "text";
    this.morphStrongsInput.placeholder = "e.g. G4100 or ἀγάπη";
    setFixedStyles(this.morphStrongsInput, "ss-s-width__100", "ss-s-font-size__12px", "ss-s-padding__5px-8px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__4px", "ss-s-background__var-background-primary", "ss-s-color__var-text-normal", "ss-s-outline__none", "ss-s-box-shadow__none", "ss-s-transition__border-color-0-15s-b-9b45c5");
    this.morphStrongsInput.addEventListener("focus", () => {
      setStyle(this.morphStrongsInput, "border-color", this.P);
      setStyle(this.morphStrongsInput, "box-shadow", `0 0 0 1px ${this.P}40`);
    });
    this.morphStrongsInput.addEventListener("blur", () => {
      fixStyle(this.morphStrongsInput, "ss-s-border-color__var-background-modif-790e7b");
      fixStyle(this.morphStrongsInput, "ss-s-box-shadow__none");
    });
    this.morphStrongsInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); void this.runMorphSearch(); }
    });

    // Row 2: Grammatical Form
    const row2 = simplePane.createEl("div");
    setFixedStyles(row2, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__4px", "ss-s-margin-bottom__10px");

    const lbl2 = row2.createEl("label");
    lbl2.textContent = "Grammatical Form";
    setFixedStyles(lbl2, "ss-s-font-size__10px", "ss-s-color__var-text-muted", "ss-s-font-weight__600");

    this.morphPatternSelect = row2.createEl("select");
    setFixedStyles(this.morphPatternSelect, "ss-s-width__100", "ss-s-font-size__12px", "ss-s-padding__5px-8px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__4px", "ss-s-background__var-background-primary", "ss-s-color__var-text-normal", "ss-s-outline__none", "ss-s-box-shadow__none", "ss-s-cursor__pointer", "ss-s-transition__border-color-0-15s-b-9b45c5");
    this.morphPatternSelect.addEventListener("focus", () => {
      setStyle(this.morphPatternSelect, "border-color", this.P);
      setStyle(this.morphPatternSelect, "box-shadow", `0 0 0 1px ${this.P}40`);
    });
    this.morphPatternSelect.addEventListener("blur", () => {
      fixStyle(this.morphPatternSelect, "ss-s-border-color__var-background-modif-790e7b");
      fixStyle(this.morphPatternSelect, "ss-s-box-shadow__none");
    });

    // Plain-English options mapped to morph code wildcards
    const MORPH_OPTIONS: Array<{ label: string; pattern: string; note: string }> = [
      { label: "Any form",                   pattern: "*",        note: "All occurrences of the specified root word." },
      { label: "Action: Completed (Aorist)",  pattern: "V-A*",    note: "Views the action as a single whole event, not ongoing. Often used for historical events." },
      { label: "Action: Ongoing (Present)",   pattern: "V-P*",    note: "Continuous or repeated action in the present time." },
      { label: "Action: Past Ongoing (Imperfect)", pattern: "V-I*", note: "Action that was continually happening in the past." },
      { label: "Action: Completed with Effect (Perfect)", pattern: "V-R*", note: "The action is complete but its effects continue to the present." },
      { label: "Mood: Command (Imperative)",  pattern: "V-*M*",   note: "A direct command, instruction, or urgent request." },
      { label: "Mood: Possibility/Purpose (Subjunctive)", pattern: "V-*S*", note: "Expresses possibility, purpose, or contingency (e.g. 'so that...')." },
      { label: "Mood: Wish/Prayer (Optative)",pattern: "V-*O*",   note: "Expresses a strong wish or remote possibility (e.g. 'God forbid!')." },
      { label: "Participle (-ing, used as noun/adj)", pattern: "V-*P*", note: "A verbal adjective (e.g. 'the one believing')." },
      { label: "Infinitive (to...)",          pattern: "V-*N*",   note: "The base form of a verb (e.g. 'to believe')." },
      { label: "Voice: Passive",              pattern: "V-*P*",   note: "The subject receives the action. Often signals God acting implicitly." },
      { label: "Case: Genitive (of/from)",    pattern: "*-G*",    note: "Expresses possession, source, or relationship (e.g. 'faith OF Christ')." },
      { label: "Case: Dative (to/for/by)",    pattern: "*-D*",    note: "Indirect object or instrument (e.g. 'saved BY grace')." },
    ];

    for (const opt of MORPH_OPTIONS) {
      const el = this.morphPatternSelect.createEl("option");
      el.value       = opt.pattern;
      el.textContent = opt.label;
      setTooltip(el, opt.note);
    }

    // Note box — shows the explanation for selected pattern
    const noteBox = simplePane.createEl("div");
    setFixedStyles(noteBox, "ss-s-font-size__11px", "ss-s-color__var-text-muted", "ss-s-line-height__1-4", "ss-s-padding__8px-10px", "ss-s-background__var-background-primary", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__4px", "ss-s-margin-bottom__10px", "ss-s-display__flex", "ss-s-gap__8px", "ss-s-align-items__flex-start");
    const noteIcon = noteBox.createEl("span");
    setHtml(noteIcon, `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="opacity:0.6"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4"></path><path d="M12 8h.01"></path></svg>`);
    setStyleText(noteIcon, `color:${this.P}; flex-shrink:0; display:flex; align-items:center;`);
    
    const noteText = noteBox.createEl("span");

    const updateNote = () => {
      const sel = MORPH_OPTIONS.find(o => o.pattern === this.morphPatternSelect.value);
      noteText.textContent = sel?.note ?? "";
    };
    updateNote();
    this.morphPatternSelect.addEventListener("change", updateNote);

    // ── Advanced mode ────────────────────────────────────────────────────
    const advancedPane = this.morphPanelEl.createEl("div");
    fixStyle(advancedPane, "ss-s-display__none");

    const advRow = advancedPane.createEl("div");
    setFixedStyles(advRow, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__4px", "ss-s-margin-bottom__10px");

    const advLbl = advRow.createEl("label");
    advLbl.textContent = "Raw Morphology Code";
    setFixedStyles(advLbl, "ss-s-font-size__10px", "ss-s-color__var-text-muted", "ss-s-font-weight__600");

    this.morphPatternInput = advRow.createEl("input");
    this.morphPatternInput.type = "text";
    this.morphPatternInput.placeholder = "e.g. V-A* or *-GSM";
    setFixedStyles(this.morphPatternInput, "ss-s-width__100", "ss-s-font-size__12px", "ss-s-font-family__var-font-monospace-monospace", "ss-s-padding__5px-8px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__4px", "ss-s-background__var-background-primary", "ss-s-color__var-text-normal", "ss-s-outline__none", "ss-s-box-shadow__none", "ss-s-transition__border-color-0-15s-b-9b45c5");
    this.morphPatternInput.addEventListener("focus", () => {
      setStyle(this.morphPatternInput, "border-color", this.P);
      setStyle(this.morphPatternInput, "box-shadow", `0 0 0 1px ${this.P}40`);
    });
    this.morphPatternInput.addEventListener("blur", () => {
      fixStyle(this.morphPatternInput, "ss-s-border-color__var-background-modif-790e7b");
      fixStyle(this.morphPatternInput, "ss-s-box-shadow__none");
    });
    this.morphPatternInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); void this.runMorphSearch(); }
    });

    // Cheat-sheet toggle
    const cheatToggle = advancedPane.createEl("button");
    cheatToggle.textContent = "View syntax reference ▾";
    setStyleText(cheatToggle, `
      background:none; border:none; box-shadow:none; outline:none;
      cursor:pointer; font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:600; color:${this.P};
      padding:0; margin-bottom:8px; transition:opacity 0.15s;
      display:inline-block;
    `);
    cheatToggle.addEventListener("mouseenter", () => fixStyle(cheatToggle, "ss-s-opacity__0-8"));
    cheatToggle.addEventListener("mouseleave", () => fixStyle(cheatToggle, "ss-s-opacity__1"));

    const cheatSheet = advancedPane.createEl("div");
    setFixedStyles(cheatSheet, "ss-s-display__none", "ss-s-font-size__11px", "ss-s-line-height__1-5", "ss-s-color__var-text-muted", "ss-s-padding__10px", "ss-s-background__var-background-primary", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__4px", "ss-s-margin-bottom__10px", "ss-s-font-family__var-font-monospace-monospace", "ss-s-max-height__200px", "ss-s-overflow-y__auto");
    setHtml(cheatSheet, `
      <b style="font-family:var(--font-interface,sans-serif);color:var(--text-normal);">Greek verb (TAGNT): V - Tense Voice Mood Person Number</b><br>
      Tense: P=Present  I=Imperfect  F=Future  A=Aorist  R=Perfect  L=Pluperfect<br>
      Voice: A=Active  M=Middle  P=Passive  D=Deponent<br>
      Mood:  I=Indicative  S=Subjunctive  O=Optative  M=Imperative  N=Infinitive  P=Participle<br>
      <br>
      <b style="font-family:var(--font-interface,sans-serif);color:var(--text-normal);">Greek noun/adj: POS - Case Number Gender</b><br>
      Case:   N=Nominative  G=Genitive  D=Dative  A=Accusative  V=Vocative<br>
      Number: S=Singular  P=Plural<br>
      Gender: M=Masculine  F=Feminine  N=Neuter<br>
      <br>
      <b style="font-family:var(--font-interface,sans-serif);color:var(--text-normal);">Hebrew verb (TAHOT): V Stem Aspect Person Gender Number</b><br>
      Stem:   q=Qal  N=Niphal  p=Piel  P=Pual  h=Hiphil  H=Hophal  t=Hithpael<br>
      Aspect: p=Perfect  i=Imperfect  w=Waw-consec  v=Imperative  a=Part.Active<br>
      <br>
      <b style="font-family:var(--font-interface,sans-serif);color:var(--text-normal);">Wildcard: * matches any characters</b><br>
      V-A*    → all aorist verb forms<br>
      V-AAI3S → aorist active indicative 3rd singular (exact)<br>
      *-G*    → any genitive noun/adj<br>
      G4100|V-A* → G4100 (pisteuō) in any aorist form
    `);

    cheatToggle.addEventListener("click", () => {
      const open = styleOf(cheatSheet, "display") !== "none";
      setStyle(cheatSheet, "display", open ? "none" : "block");
      cheatToggle.textContent  = open ? "Hide syntax reference ▴" : "View syntax reference ▾";
    });

    // ── Search button (shared) ────────────────────────────────────────────
    const searchBtnWrap = this.morphPanelEl.createEl("div");
    setFixedStyles(searchBtnWrap, "ss-s-display__flex", "ss-s-justify-content__flex-end");

    const searchBtn = searchBtnWrap.createEl("button");
    searchBtn.textContent = "Search Grammar";
    searchBtn.className = "mod-cta";
    setStyleText(searchBtn, `
      padding:6px 14px; font-size:calc(12px * var(--ss-ui-scale, 1)); font-weight:600;
      border:none; border-radius:4px; cursor:pointer;
      background:${this.P}; color:white;
      transition:opacity 0.15s;
    `);
    searchBtn.addEventListener("mouseenter", () => fixStyle(searchBtn, "ss-s-opacity__0-9"));
    searchBtn.addEventListener("mouseleave", () => fixStyle(searchBtn, "ss-s-opacity__1"));
    searchBtn.addEventListener("click", () => { void this.runMorphSearch(); });

    // ── Mode toggle wiring ────────────────────────────────────────────────
    modeToggle.addEventListener("click", () => {
      this.morphAdvancedMode = !this.morphAdvancedMode;
      setStyle(simplePane, "display", this.morphAdvancedMode ? "none"  : "block");
      setStyle(advancedPane, "display", this.morphAdvancedMode ? "block" : "none");
      modeToggle.textContent     = this.morphAdvancedMode ? "simple ▴" : "advanced ▾";
      if (this.morphAdvancedMode) this.morphPatternInput.focus();
    });

    // Assemble
    simplePane.appendChild(row1);
    simplePane.appendChild(row2);
    simplePane.appendChild(noteBox);
    advancedPane.appendChild(advRow);
    advancedPane.appendChild(cheatToggle);
    advancedPane.appendChild(cheatSheet);
    this.morphPanelEl.appendChild(titleRow);
    this.morphPanelEl.appendChild(simplePane);
    this.morphPanelEl.appendChild(advancedPane);
    this.morphPanelEl.appendChild(searchBtnWrap);
  }

  private async runMorphSearch(): Promise<void> {
    await ensureSearchIndex();

    let strongsNum = this.morphStrongsInput.value.trim().toUpperCase().replace(/^([GH])0+/, "$1");
    let morphPat: string;

    if (this.morphAdvancedMode) {
      // Advanced: parse "G4100|V-A*" from the raw input, or use as morph-only
      const raw = this.morphPatternInput.value.trim();
      if (raw.includes("|")) {
        const [left, right] = raw.split("|", 2);
        const norm = left.trim().toUpperCase().replace(/^([GH])0+/, "$1");
        if (/^[GH]\d+$/.test(norm)) { strongsNum = norm; morphPat = right.trim(); }
        else morphPat = raw;
      } else {
        morphPat = raw;
      }
    } else {
      morphPat = this.morphPatternSelect.value;
    }

    if (!morphPat || morphPat === "*" && !strongsNum) {
      new Notice("Hyperbible: Enter a lemma or a morph pattern to search.");
      return;
    }

    const results = morphSearch(strongsNum, morphPat);
    const modeLabel = strongsNum
      ? `${strongsNum} · ${morphPat}`
      : morphPat;

    this.showSearchResults(modeLabel, results, "morph");
  }

  private buildIndexingBar(root: HTMLElement): void {
    this.indexingBarEl = root.createEl("div");
    setFixedStyles(this.indexingBarEl, "ss-s-display__none", "ss-s-align-items__center", "ss-s-gap__6px", "ss-s-flex-shrink__0", "ss-s-padding__3px-12px", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-font-size__10px", "ss-s-color__var-text-muted");

    // Animated spinner dot
    const dot = this.indexingBarEl.createEl("span");
    dot.className = "ss-indexing-dot";
    setStyleText(dot, `font-size:calc(10px * var(--ss-ui-scale, 1)); color:${this.P}; font-weight:700;`);
    dot.textContent = "Indexing notes";

    // Show if scan is already running at panel open time
    if (isVaultIndexScanning()) fixStyle(this.indexingBarEl, "ss-s-display__flex");

    // Hide when ready
    onVaultIndexReady(() => {
      fixStyle(this.indexingBarEl, "ss-s-display__none");
    });
  }

  private buildSearchResults(root: HTMLElement): void {
    this.searchResultsEl = root.createEl("div");
    setFixedStyles(this.searchResultsEl, "ss-s-display__none", "ss-s-flex-direction__column", "ss-s-flex__1", "ss-s-overflow__hidden", "ss-s-min-height__0", "ss-s-position__relative");
  }

  // ── Search logic ──────────────────────────────────────────────────────────

  /** `restoring` is set when Back re-opens an earlier search, which must not add history of its own. */
  async runSearch(restoring = false): Promise<void> {
    const raw = this.searchInput.value.trim();
    if (!raw) return;

    // Remember where a new search was started from, so Back returns there.
    if (!restoring) {
      if (this.searchMode && this.activeSearchQuery && this.activeSearchQuery !== raw) {
        this.pushNav(this.currentSearchEntry());
      } else if (!this.searchMode && !this.bibleMode && this.currentRef) {
        this.pushNav({ type: "research", ref: this.currentRef });
      }
    }

    // Start the search animation and let one frame paint before work begins.
    // The scanners yield to the event loop on a time budget, so the animation
    // keeps playing for exactly as long as the search actually takes — no
    // artificial sleeps needed on either side.
    (this as any)._startSearchAnim?.();
    await new Promise<void>(r => requestAnimationFrame(() => r()));

    // ── Verse address shortcut ────────────────────────────────────────────────
    const normalized = raw.replace(/[a-zA-Z]+/g, w =>
      w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
    );
    const parsedAddress = parseScriptureRefs(normalized);
    if (parsedAddress.length > 0) {
      (this as any)._stopSearchAnim?.();
      this.exitSearch(false);
      void this.setRef(parsedAddress[0], this.currentEditor);
      return;
    }

    // ── Strong's / word search ────────────────────────────────────────────────
    // The build must be awaited: the index object exists from the first line
    // of buildSearchIndex, so an un-awaited build lets search() scan a
    // half-populated index and silently return partial results. search()
    // already falls through to semantic search internally when results are
    // sparse — no second semantic pass needed here.
    await ensureSearchIndex();
    const { results, mode } = await search(raw);

    (this as any)._stopSearchAnim?.();
    this.showSearchResults(raw, results, mode);
  }

  /** `rerender` redraws the same results (a sort change) without changing what else is on screen. */
  private showSearchResults(query: string, results: SearchResult[], mode: string, rerender = false): void {
    if (this.searchPopover) {
      this.searchPopover.remove();
      this.searchPopover = null;
    }
    
    this.searchMode = true;
    this.activeSearchQuery = query;

    if (!rerender) {
      // Alone, the results fill the panel. Over the Bible they're a section above the text.
      this.searchCollapsed = false;
      this.setSearchDocked(this.bibleMode);
      if (!this.bibleMode) {
        fixStyle(this.emptyEl, "ss-s-display__none");
        fixStyle(this.contentWrapEl, "ss-s-display__none");
      }
    }
    fixStyle(this.searchResultsEl, "ss-s-display__flex");
    this.searchResultsEl.empty();

    // Focus + select input so user can immediately retype
    if (!rerender) setTimeout(() => { this.searchInput.focus(); this.searchInput.select(); }, 50);

    // ── Results header ────────────────────────────────────────────
    const hdr = this.searchResultsEl.createEl("div", { cls: "ss-search-hdr" });
    setFixedStyles(hdr, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__space-between", "ss-s-padding__5px-10px", "ss-s-flex-shrink__0", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f");
    // Left: collapse chevron (shown only when the results share the panel) and the label.
    const hdrLeft = hdr.createDiv({ cls: "ss-search-hdr-left" });
    const collapseBtn = hdrLeft.createEl("button", { cls: "ss-search-collapse" });
    setIcon(collapseBtn, "chevron-down");
    setTooltip(collapseBtn, "Collapse or expand the search results");
    collapseBtn.setAttribute("aria-expanded", String(!(this.searchDocked && this.searchCollapsed)));
    hdrLeft.addEventListener("click", (e) => { e.stopPropagation(); this.toggleSearchCollapsed(); });
    const lbl = hdrLeft.createEl("span");
    setStyleText(lbl, `font-size:calc(11px * var(--ss-ui-scale, 1)); font-weight:700; color:var(--ss-dock-accent); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;`);

    const modeLabel: Record<string, string> = {
      strongs:  "Strong's",
      english:  "English",
      original: "Original Language",
      phrase:   "Phrase",
      boolean:  "Boolean",
      semantic: "Concept Match",
      morph:    "Morphology",
    };

    // ── Sort helpers ─────────────────────────────────────────────────────────
    const getCanonicalIdx = (ref: string) => {
      const parts = ref.split(" ");
      const last = parts[parts.length - 1];
      const name = ref.slice(0, ref.length - last.length).trim();
      const bookIdx = BIBLE_BOOKS.findIndex(b => b.name === name);
      const [ch, vs] = last.split(":").map(n => parseInt(n, 10));
      return (bookIdx * 100000) + ((ch || 0) * 1000) + (vs || 0);
    };

    const sortResults = () => {
      if (this.searchSort === "score") {
        // Primary: descending relevance score; secondary: canonical within equal scores
        results.sort((a, b) => {
          const sd = (b.score ?? 0) - (a.score ?? 0);
          if (Math.abs(sd) > 0.001) return sd;
          return getCanonicalIdx(a.reference) - getCanonicalIdx(b.reference);
        });
      } else {
        results.sort((a, b) => {
          const va = getCanonicalIdx(a.reference);
          const vb = getCanonicalIdx(b.reference);
          return this.searchSort === "canonical" ? va - vb : vb - va;
        });
      }
    };
    sortResults();

    const displayQuery = mode === "strongs"
      ? query.toUpperCase().replace(/^([GH])0+/, "$1")
      : `"${query}"`;

    const labelPrefix = modeLabel[mode] || "Search";
    lbl.textContent = results.length
      ? `${labelPrefix}: ${displayQuery} — ${results.length} result${results.length === 1 ? "" : "s"}`
      : `${labelPrefix}: ${displayQuery} — no results`;
    // Say which engine found concept matches: the meaning model, Smart Connections, or plain
    // keyword scoring when neither could load (it downloads ~23 MB the first time, so needs internet).
    if (mode === "semantic" || results.some(r => (r as any).isSemantic)) {
      const engine = getEmbeddingSource();
      lbl.title = engine === "none"
        ? "Concept matches came from keyword scoring: the meaning model couldn't load (it needs internet the first time)."
        : `Concept matches by meaning (${engine === "xenova" ? "built-in model" : "Smart Connections model"}).`;
      if (engine === "none") lbl.textContent += " · keyword fallback";
    }
    const rightSide = hdr.createEl("div");
    setFixedStyles(rightSide, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__2px");

    const hasScores = results.some(r => (r.score ?? 0) > 0);
    if (!hasScores && this.searchSort === "score") {
      this.searchSort = "canonical";
    }

    if (hasScores) {
      const percBtn = rightSide.createEl("button");
      percBtn.textContent = "%";
      setTooltip(percBtn, "Sort by relevance (most likely first, then canonical)");
      const isScore = this.searchSort === "score";
      setStyleText(percBtn, `
        background:none; border:none; font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700; padding:2px 6px; cursor:pointer;
        transition:color 0.12s, opacity 0.12s;
        ${isScore ? `color:var(--ss-dock-accent); opacity:1;` : `color:var(--text-muted); opacity:0.6;`}
      `);
      percBtn.addEventListener("mouseenter", () => {
        if (!isScore) { fixStyle(percBtn, "ss-s-opacity__0-9"); setStyle(percBtn, "color", "var(--ss-dock-accent)"); }
      });
      percBtn.addEventListener("mouseleave", () => {
        if (!isScore) { fixStyle(percBtn, "ss-s-opacity__0-6"); fixStyle(percBtn, "ss-s-color__var-text-muted"); }
      });
      percBtn.addEventListener("click", () => {
        this.searchSort = "score";
        this.showSearchResults(query, results, mode, true);
      });
    }

    const sortBtn = rightSide.createEl("button");
    const isRev = this.searchSort === "reverse";
    sortBtn.textContent = isRev ? "R↓" : "G↓";
    setTooltip(sortBtn, "Toggle Sort Order (Genesis → Revelation / Reverse)");
    
    const isBookSort = this.searchSort !== "score";
    setStyleText(sortBtn, `
      background:none; border:none; font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700; padding:2px 6px; cursor:pointer;
      transition:color 0.12s, opacity 0.12s; margin-right:4px;
      ${isBookSort ? `color:var(--ss-dock-accent); opacity:1;` : `color:var(--text-muted); opacity:0.6;`}
    `);
    sortBtn.addEventListener("mouseenter", () => {
        fixStyle(sortBtn, "ss-s-opacity__1");
        if (!isBookSort) setStyle(sortBtn, "color", "var(--ss-dock-accent)");
    });
    sortBtn.addEventListener("mouseleave", () => {
        if (!isBookSort) { fixStyle(sortBtn, "ss-s-opacity__0-6"); fixStyle(sortBtn, "ss-s-color__var-text-muted"); }
    });
    sortBtn.addEventListener("click", () => {
      this.searchSort = this.searchSort === "canonical" ? "reverse" : "canonical";
      this.showSearchResults(query, results, mode, true);
    });

    const backBtn = rightSide.createEl("button");
    backBtn.textContent = "Close search";
    setStyleText(backBtn, `background:none;border:none;box-shadow:none;cursor:pointer;font-size:calc(10px * var(--ss-ui-scale, 1));color:var(--ss-dock-accent);padding:0 0 0 6px;font-weight:600;`);
    backBtn.addEventListener("click", (e) => { e.stopPropagation(); this.exitSearch(); });


    // ── Definition panel (Strong's and original-language searches) ────────
    if (mode === "strongs" || mode === "original") {
      // Derive the Strong's number to look up
      let strongsToFetch: string | null = null;
      if (mode === "strongs") {
        strongsToFetch = query.toUpperCase().replace(/^([GH])0+/, "$1");
      } else if (results[0]?.matchedWord?.strongs) {
        strongsToFetch = results[0].matchedWord.strongs;
      }

      if (strongsToFetch) {
        const defPanel = this.searchResultsEl.createEl("div");
        setStyleText(defPanel, `
          flex-shrink:0; margin:6px 8px 2px; border-radius:7px;
          padding:8px 10px; background:var(--ss-sr-light);
          border:1px solid var(--ss-sr-mid);
        `);
        const defHdr = defPanel.createEl("div");
        setStyleText(defHdr, `font-size:calc(10px * var(--ss-ui-scale, 1));color:var(--ss-sr-deep);font-weight:700;margin-bottom:4px;`);
        defHdr.textContent = `${strongsToFetch} · loading…`;
        const defBody = defPanel.createEl("div");
        setStyleText(defBody, `font-size:calc(11px * var(--ss-ui-scale, 1));color:var(--ss-sr-deep);line-height:1.6;`);
        defBody.textContent = "";

        void fetchStrongsDefinition(strongsToFetch).then(def => {
          if (!def) { defHdr.textContent = strongsToFetch!; defBody.textContent = "Definition unavailable."; return; }
          defHdr.textContent = [def.number, def.original, def.transliteration].filter(Boolean).join(" · ");
          defBody.textContent = buildSimpleDefinition(def.definition, def.biblical);
        });
      }
    }

    if (!results.length) {
      const empty = this.searchResultsEl.createEl("div");
      setFixedStyles(empty, "ss-s-flex__1", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-font-size__12px", "ss-s-color__var-text-muted", "ss-s-text-align__center", "ss-s-padding__24px");
      const hint = mode === "strongs"
        ? "Make sure the interlinear data files are loaded."
        : mode === "phrase"
          ? "Try fewer words, or check spelling. Paraphrased verses may appear with stemmed matching."
          : mode === "boolean"
            ? "Use AND, OR, NOT between terms. Example: faith AND works, love OR grace."
            : "Try a different spelling, or search by Strong's number (G25).";
      empty.textContent = `No results for ${displayQuery}. ${hint}`;
      return;
    }

    // ── Hover popover — appended to body to escape any overflow:hidden parents ──
    const popover = document.createElement("div");
    setFixedStyles(popover, "ss-s-display__none", "ss-s-position__fixed", "ss-s-z-index__9999", "ss-s-max-width__280px", "ss-s-padding__8px-10px", "ss-s-background__var-background-primary", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__7px", "ss-s-box-shadow__0-4px-16px-rgba-0-0-0-0-18", "ss-s-font-size__12px", "ss-s-color__var-text-normal", "ss-s-line-height__1-6", "ss-s-pointer-events__none");
    this.searchPopover = popover;
    document.body.appendChild(popover);
    // Clean up popover when search exits
    const cleanupPopover = () => {
      if (this.searchPopover) {
        this.searchPopover.remove();
        this.searchPopover = null;
      }
    };
    backBtn.addEventListener("click", cleanupPopover);
    let popoverHideTimer: ReturnType<typeof setTimeout> | null = null;


    // ── Result list ───────────────────────────────────────────────
    const list = this.searchResultsEl.createEl("div");
    setFixedStyles(list, "ss-s-flex__1", "ss-s-overflow-y__auto", "ss-s-min-height__0");
    this.searchListEl = list;

    for (const result of results) {
      const wrap = list.createEl("div");
      setFixedStyles(wrap, "ss-s-position__relative", "ss-s-overflow__hidden");

      // ✅ Derive color from the referenced book, not the panel's current book
      const _srColor = contrastSafeText(getRefBookColor(result.reference));

      const underlay = wrap.createEl("div");
      underlay.setAttribute("data-ss-underlay", "1");
      setStyleText(underlay, `position:absolute;inset:0;background:${_srColor};display:flex;align-items:center;justify-content:flex-end;padding-right:20px;gap:8px;`);
      const srSent = underlay.createEl("span");
      srSent.textContent = "Quote";
      setFixedStyles(srSent, "ss-s-font-size__11px", "ss-s-font-weight__700", "ss-s-color__fff", "ss-s-opacity__0-5", "ss-s-transition__opacity-0-12s");
      const srQuill = underlay.createEl("span");
      setHtml(srQuill, getIcon("embed-text-white-qwill", 40));
      setFixedStyles(srQuill, "ss-s-line-height__1", "ss-s-opacity__0-5", "ss-s-transform__scale-0-85", "ss-s-transition__opacity-0-12s-transf-476870", "ss-s-display__flex");

      const row = wrap.createEl("div");
      setFixedStyles(row, "ss-s-padding__7px-12px", "ss-s-cursor__pointer", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-background__var-background-primary", "ss-s-will-change__transform", "ss-s-position__relative");
      row.addEventListener("mouseenter", (e) => {
        if (!row.dataset.ssDragging) fixStyle(row, "ss-s-background__var-background-secondary");
        if (popoverHideTimer) { clearTimeout(popoverHideTimer); popoverHideTimer = null; }
        const fullVerse = this.getKJVPreview(result.reference);
        if (!fullVerse) return;
        popover.textContent = fullVerse;
        const rect = row.getBoundingClientRect();
        const popH = 80;
        const spaceBelow = window.innerHeight - rect.bottom - 8;
        const top = spaceBelow > popH ? rect.bottom + 4 : rect.top - popH - 4;
        setStyle(popover, "left", `${rect.left}px`);
        setStyle(popover, "width", `${rect.width}px`);
        setStyle(popover, "top", `${top}px`);
        fixStyle(popover, "ss-s-display__block");
      });
      row.addEventListener("mouseleave", () => {
        fixStyle(row, "ss-s-background__var-background-primary");
        popoverHideTimer = setTimeout(() => { fixStyle(popover, "ss-s-display__none"); }, 120);
      });

      const topRow = row.createEl("div");
      setFixedStyles(topRow, "ss-s-display__flex", "ss-s-align-items__baseline", "ss-s-gap__6px", "ss-s-margin-bottom__2px");
      const ref = topRow.createEl("span");
      ref.textContent = result.reference;
      // ✅ Use the same derived book color for the address text
      setStyleText(ref, `font-size:calc(11px * var(--ss-ui-scale, 1)); font-weight:700; color:${_srColor};`);

      if (result.matchedWord && mode !== "strongs") {
        const chip = topRow.createEl("span");
        const mw = result.matchedWord;
        const parts = [mw.original, mw.gloss, mw.strongs].filter(Boolean);
        chip.textContent = parts.join(" · ");
        setStyleText(chip, `font-size:calc(9px * var(--ss-ui-scale, 1));color:var(--ss-sr-mid);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex-shrink:1;min-width:0;`);
      }
      
      if (result.source) {
        const badge = topRow.createEl("span");
        const icon  = result.source === "Vector" ? "🧠" 
                    : result.source === "Link"   ? "🔗" 
                    : result.source === "Exact"  ? "🎯" 
                    : result.source === "Phrase" ? "📜" 
                    : result.source === "Morph"  ? "Ω" 
                    : "🔍";
        badge.textContent = `${icon} ${result.source}`;
        if (result.score) badge.title = `Score: ${(result.score * 100).toFixed(1)}%`;
        setStyleText(badge, `font-size:calc(9px * var(--ss-ui-scale, 1)); background:var(--ss-sr-light); color:var(--ss-dock-accent); padding:1px 4px; border-radius:4px; font-weight:700; border:1px solid color-mix(in srgb, var(--ss-dock-accent) 19%, transparent);`);
      }

      const preview = row.createEl("div");
      preview.textContent = result.preview || "…";
      setFixedStyles(preview, "ss-s-font-size__11px", "ss-s-color__var-text-muted", "ss-s-line-height__1-4");

      // Tap → load into panel
      const onTap = () => {
        fixStyle(popover, "ss-s-display__none");
        const parsed = parseScriptureRefs(result.reference);
        if (parsed.length) {
          const sRef = parsed[0];
          
          // ── Smart Interlinear Switching ──
          // If the match was original language, ensure the correct interlinear mode is active
          if (result.matchedWord?.strongs) {
            const sn = result.matchedWord.strongs.toUpperCase();
            if (sn.startsWith("H")) {
              this.interlinearState = "MT"; // Hebrew OT
            } else if (sn.startsWith("G")) {
              // Greek match: check if book is OT (needs LXX) or NT (needs regular MT/Greek)
              const isOT = OT_BOOKS.has(sRef.book);
              this.interlinearState = isOT ? "LXX" : "MT";
            }
          }

          if (mode === "strongs") {
            const q = this.searchInput.value.trim().toUpperCase().replace(/^([GH])0+/, "$1");
            this.pendingStrongsHighlight = q;
          } else if ((mode === "original" || mode === "english") && result.matchedWord?.strongs) {
            this.pendingStrongsHighlight = result.matchedWord.strongs;
          }
          // Back returns to these results at the same scroll position. The verse that was open
          // before the search is already in history (runSearch put it there), so setRef must
          // not push it again on top of the search.
          // (In Bible mode the results stay above the text, so Back isn't needed to return to them.)
          const entry = this.currentSearchEntry();
          if (entry.query && !this.bibleMode) this.pushNav(entry);
          this.flashVerseText(row, () => {
            // The results stay on screen as a collapsible section above the verse, with the
            // opened result marked, so several results can be read in turn.
            this.searchListEl?.querySelectorAll(".ss-search-current").forEach(el => el.removeClass("ss-search-current"));
            row.addClass("ss-search-current");
            this.setSearchDocked(true);
            void this.setRef(parsed[0], this.currentEditor, false);
            row.scrollIntoView({ block: "nearest" });
          });
        }
      };

      // Swipe left → embed
      const onEmbed = () => {
        const parsed = parseScriptureRefs(result.reference);
        if (!parsed.length) return;
        const style = getGlobalEmbedStyle(this.settings);
        const ed = this.getBestEditor();
        if (!ed) { new Notice("Open a note first"); return; }
        embedAtCursor(ed, parsed[0], style, this.settings)
          .then(() => this.showEmbedToast(result.reference))
          .catch(console.error);
      };

      // ── Long-press → push to Bible mode ──────────────────────────────────
      // Mirrors the same gesture on cross-reference cards.
      {
        const parsed = parseScriptureRefs(result.reference);
        if (parsed.length) {
          const srRef = parsed[0];
          let srLongTimer: ReturnType<typeof setTimeout> | null = null;
          let srTouchActive = false;
          let srTouchTimer: ReturnType<typeof setTimeout> | null = null;
          let srStartX = 0, srStartY = 0;

          const cancelSrLong = () => { if (srLongTimer) { clearTimeout(srLongTimer); srLongTimer = null; } };
          const fireSrLong = () => {
            cancelSrLong();
            fixStyle(popover, "ss-s-display__none");
            // Ripple flash on the row before fling
            this.flashVerseText(row, () => {
              this.exitSearch(false);
              if (!this.bibleMode) this.enterBibleMode();
              const book = BIBLE_BOOKS.find(b => b.name === srRef.book);
              if (book) {
                this.bibleModeView!.goTo(
                  book.id,
                  srRef.chapter,
                  `${srRef.book} ${srRef.chapter}:${srRef.verseStart}`
                );
              }
            });
          };

          row.addEventListener("touchstart", (e) => {
            if (srTouchTimer) { clearTimeout(srTouchTimer); srTouchTimer = null; }
            srTouchActive = true;
            srStartX = e.touches[0].clientX;
            srStartY = e.touches[0].clientY;
            srLongTimer = setTimeout(fireSrLong, 600);
          }, { passive: true });
          row.addEventListener("touchmove", (e) => {
            // Cancel long-press if finger moved more than 10 px (thumb scroll)
            const dx = e.touches[0].clientX - srStartX;
            const dy = e.touches[0].clientY - srStartY;
            if (Math.abs(dx) > 10 || Math.abs(dy) > 10) cancelSrLong();
          }, { passive: true });
          row.addEventListener("touchend", () => {
            cancelSrLong();
            if (srTouchTimer) clearTimeout(srTouchTimer);
            srTouchTimer = setTimeout(() => { srTouchActive = false; srTouchTimer = null; }, 500);
          }, { passive: true });
          row.addEventListener("touchcancel", () => {
            cancelSrLong();
            if (srTouchTimer) clearTimeout(srTouchTimer);
            srTouchTimer = setTimeout(() => { srTouchActive = false; srTouchTimer = null; }, 500);
          }, { passive: true });

          // Desktop: hold mouse button for 600 ms
          row.addEventListener("mousedown", (e) => {
            if (srTouchActive || e.button !== 0) return;
            srStartX = e.clientX; srStartY = e.clientY;
            srLongTimer = setTimeout(fireSrLong, 600);
          });
          row.addEventListener("mouseup",    () => { if (!srTouchActive) cancelSrLong(); });
          row.addEventListener("mousemove",  (e) => {
            if (!srTouchActive && srLongTimer) {
              const dx = e.clientX - srStartX;
              const dy = e.clientY - srStartY;
              if (Math.abs(dx) > 5 || Math.abs(dy) > 5) cancelSrLong();
            }
          });
          row.addEventListener("mouseleave", () => { if (!srTouchActive) cancelSrLong(); });
        }
      }

      this.wireSwipeEmbed(row, wrap, onTap, onEmbed);
    }
  }

  /** Get full KJV verse text for hover previews */
  private getKJVPreview(verseKey: string): string {
    return getKJVText(verseKey);
  }

  /** Docked: results share the panel with a verse or the Bible, in their own collapsible section. */
  private setSearchDocked(docked: boolean): void {
    this.searchDocked = docked;
    if (!docked) this.searchCollapsed = false;
    const collapsed = docked && this.searchCollapsed;
    this.searchResultsEl.toggleClass("ss-search-dock", docked);
    this.searchResultsEl.toggleClass("is-collapsed", collapsed);
    this.searchResultsEl.querySelector(".ss-search-collapse")?.setAttribute("aria-expanded", String(!collapsed));
  }

  private toggleSearchCollapsed(): void {
    if (!this.searchDocked) return;
    this.searchCollapsed = !this.searchCollapsed;
    this.setSearchDocked(true);
  }

  /** Bible mode: shows or hides the search bar, and any results, above the Bible text. */
  private showBibleSearch(show: boolean): void {
    if (!this.bibleMode) return;
    this.bibleSearchVisible = show;
    this.bibleSearchBtn?.toggleClass("is-active", show);
    fixStyle(this.searchBarEl, show ? "ss-s-display__flex" : "ss-s-display__none");
    if (this.searchMode) {
      fixStyle(this.searchResultsEl, show ? "ss-s-display__flex" : "ss-s-display__none");
      if (show) this.setSearchDocked(true);
    }
    if (show) window.setTimeout(() => { this.searchInput?.focus(); this.searchInput?.select(); }, 30);
  }

  private exitSearch(refocus = true): void {
    this.searchMode = false;
    this.activeSearchQuery = "";
    this.setSearchDocked(false);
    fixStyle(this.searchResultsEl, "ss-s-display__none");
    if (this.bibleMode) {
      // Closing the search in Bible mode also hides its bar, leaving the clean Bible view.
      this.showBibleSearch(false);
      return;
    }
    if (this.currentRef) {
      fixStyle(this.emptyEl, "ss-s-display__none");
      fixStyle(this.contentWrapEl, "ss-s-display__flex");
    } else {
      fixStyle(this.emptyEl, "ss-s-display__flex");
    }
    if (refocus) {
      setTimeout(() => { this.searchInput?.focus(); this.searchInput?.select(); }, 50);
    }
  }

  /**
   * Navigates to an adjacent verse, with full wraparound:
   *   verse → chapter → book → Genesis 1:1 (or Revelation 22:21 going back).
   * Uses the loaded KJV store to validate verse existence rather than
   * assuming sequential verse numbers — prevents the "1 John 1:11" off-by-one crash.
   */
  private async navigateVerse(dir: 1 | -1): Promise<void> {
    if (!this.currentRef) return;
    const { BIBLE_BOOKS } = await import("./bibleData");
    const { getKJVData } = await import("./fetcher");
    const kjv = getKJVData();

    const CANONICAL_BOOKS = BIBLE_BOOKS.filter(b => b.id >= 1 && b.id <= 66);

    let bookIdx = CANONICAL_BOOKS.findIndex(b => b.name === this.currentRef!.book);
    // Fallback: book may be Apocrypha, not in CANONICAL_BOOKS — just go to Genesis
    if (bookIdx < 0) bookIdx = 0;

    let ch = this.currentRef.chapter;
    let vs = this.currentRef.verseStart + dir;

    const hasVerse = (bookName: string, chapter: number, verse: number): boolean =>
      `${bookName} ${chapter}:${verse}` in kjv;

    if (dir === 1) {
      // Forward: try next verse in same chapter
      const book = CANONICAL_BOOKS[bookIdx];
      if (!hasVerse(book.name, ch, vs)) {
        // End of chapter → next chapter, verse 1
        ch += 1;
        vs = 1;
        if (!hasVerse(book.name, ch, vs)) {
          // End of book → next book, chapter 1, verse 1
          bookIdx += 1;
          if (bookIdx >= CANONICAL_BOOKS.length) {
            // End of Revelation → wrap to Genesis 1:1
            bookIdx = 0;
          }
          ch = 1; vs = 1;
        }
      }
    } else {
      // Backward: try previous verse in same chapter
      if (vs < 1) {
        // Beginning of chapter → previous chapter, last verse
        ch -= 1;
        if (ch < 1) {
          // Beginning of book → previous book, last chapter, last verse
          bookIdx -= 1;
          if (bookIdx < 0) {
            // Genesis 1:1 → wrap to Revelation 22:21
            bookIdx = CANONICAL_BOOKS.length - 1;
          }
          ch = CANONICAL_BOOKS[bookIdx].chapters;
        }
        // Find last verse in this chapter by probing down from a safe max
        const bookName = CANONICAL_BOOKS[bookIdx].name;
        vs = 1;
        for (let probe = 200; probe >= 1; probe--) {
          if (hasVerse(bookName, ch, probe)) { vs = probe; break; }
        }
      }
    }

    const nextRefStr = `${CANONICAL_BOOKS[bookIdx].name} ${ch}:${vs}`;
    const parsed = parseScriptureRefs(nextRefStr);
    if (parsed.length) {
      void this.setRef(parsed[0], this.currentEditor);
    }
  }

  private buildHeader(root: HTMLElement): void {

    const bar = root.createEl("div");
    setFixedStyles(bar, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__0", "ss-s-flex-shrink__0", "ss-s-height__38px", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-position__relative");

    // ── LEFT: Back button + Mode toggle ──────────────────────────────────────
    const leftBar = bar.createEl("div");
    setFixedStyles(leftBar, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__0", "ss-s-padding__0-8px", "ss-s-z-index__2");

    // ◄ Back button — prominent left
    this.backBtn = leftBar.createEl("button");
    setTooltip(this.backBtn, "Back");
    setStyleText(this.backBtn, `
      box-sizing:border-box; width:28px; height:24px; padding:0;
      background:transparent !important; border:none !important; box-shadow:none !important; cursor:pointer;
      font-size:calc(18px * var(--ss-ui-scale, 1)); line-height:24px; text-align:center;
      color:${this.P}; flex-shrink:0; display:none;
      transition:opacity 0.15s, transform 0.15s;
    `);
    this.backBtn.textContent = "◄";
    this.backBtn.addEventListener("mouseenter", () => { fixStyle(this.backBtn, "ss-s-transform__translatex-2px"); });
    this.backBtn.addEventListener("mouseleave", () => { clearStyle(this.backBtn, "transform"); });
    this.backBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.navigateBack();
    });

    this.bibleToggleBtn = leftBar.createEl("button");
    setTooltip(this.bibleToggleBtn, "Open Bible");
    this.bibleToggleBtn.className = "ss-mode-icon";
    setFixedStyles(this.bibleToggleBtn, "ss-s-box-sizing__border-box", "ss-s-flex-shrink__0", "ss-s-padding__0-6px", "ss-s-margin__0", "ss-s-height__38px", "ss-s-background__transparent-imp", "ss-s-border__none-imp", "ss-s-box-shadow__none-imp", "ss-s-border-radius__0", "ss-s-cursor__pointer", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-opacity__0-8", "ss-s-transition__opacity-0-15s");
    setHtml(this.bibleToggleBtn, researchBibleSvg(24));
    this.bibleToggleBtn.addEventListener("mouseenter", () => {
      fixStyle(this.bibleToggleBtn, "ss-s-animation__ss-spring-in-0-38s-c-ec4904");
      fixStyle(this.bibleToggleBtn, "ss-s-opacity__1");
    });
    this.bibleToggleBtn.addEventListener("mouseleave", () => {
      fixStyle(this.bibleToggleBtn, "ss-s-animation__ss-spring-out-0-32s-c007ce");
      setStyle(this.bibleToggleBtn, "opacity", this.bibleMode ? "1" : "0.8");
    });
    this.bibleToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.toggleBibleMode();
    });

    // Bible mode: a quiet gray magnifier beside the Bible icon opens the search bar, cursor ready.
    this.bibleSearchBtn = leftBar.createEl("button", { cls: "ss-bible-search-btn" });
    setIcon(this.bibleSearchBtn, "search");
    setTooltip(this.bibleSearchBtn, "Search the Bible");
    this.bibleSearchBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showBibleSearch(!this.bibleSearchVisible);
    });

    // ── CENTER: Absolutely Centered Elements ──
    const centerWrap = bar.createEl("div");
    setFixedStyles(centerWrap, "ss-s-position__absolute", "ss-s-left__0", "ss-s-right__0", "ss-s-top__0", "ss-s-bottom__0", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-pointer-events__none", "ss-s-z-index__1");

    this.readerCenterEl = centerWrap.createEl("div");
    setFixedStyles(this.readerCenterEl, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-gap__8px", "ss-s-pointer-events__auto");

    const prevVerseBtn = this.readerCenterEl.createEl("button");
    prevVerseBtn.textContent = "‹";
    setFixedStyles(prevVerseBtn, "ss-s-background__none-imp", "ss-s-border__none-imp", "ss-s-box-shadow__none-imp", "ss-s-cursor__pointer", "ss-s-padding__0", "ss-s-font-size__16px", "ss-s-color__var-text-muted", "ss-s-opacity__0-6", "ss-s-line-height__1");
    setTooltip(prevVerseBtn, "Previous verse");
    prevVerseBtn.addEventListener("click", () => { void this.navigateVerse(-1); });

    this.refLbl = this.readerCenterEl.createEl("span");
    this.refLbl.className = "ss-panel-ref-lbl";
    setStyleText(this.refLbl, `
      font-size:calc(12px * var(--ss-ui-scale, 1)); font-weight:700; color:${this.P};
      white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
      max-width:140px; cursor:pointer;
      text-decoration-line:underline; text-decoration-style:dotted;
      text-underline-offset:2px;
      transition:opacity 0.15s;
    `);
    this.refLbl.textContent = "";
    setTooltip(this.refLbl, "Open in Bible reader");
    makeKeyboardClickable(this.refLbl);
    this.refLbl.addEventListener("click", (e) => {
      e.stopPropagation();
      const ref = this.currentRef;
      if (!ref) return;
      if (!this.bibleMode) this.enterBibleMode();
      const book = BIBLE_BOOKS.find(b => b.name === ref.book);
      if (book && this.bibleModeView) {
        this.bibleModeView.goTo(book.id, ref.chapter, ref.chapterOnly ? undefined : `${ref.book} ${ref.chapter}:${ref.verseStart}`);
      }
    });

    const nextVerseBtn = this.readerCenterEl.createEl("button");
    nextVerseBtn.textContent = "›";
    setFixedStyles(nextVerseBtn, "ss-s-background__none-imp", "ss-s-border__none-imp", "ss-s-box-shadow__none-imp", "ss-s-cursor__pointer", "ss-s-padding__0", "ss-s-font-size__16px", "ss-s-color__var-text-muted", "ss-s-opacity__0-6", "ss-s-line-height__1");
    setTooltip(nextVerseBtn, "Next verse");
    nextVerseBtn.addEventListener("click", () => { void this.navigateVerse(1); });

    // Bible mode center (hidden in Reader mode)
    this.bibleCenterEl = centerWrap.createEl("div");
    setFixedStyles(this.bibleCenterEl, "ss-s-display__none", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-gap__5px", "ss-s-cursor__pointer", "ss-s-user-select__none", "ss-s-padding__0-6px", "ss-s-pointer-events__auto");
    setTooltip(this.bibleCenterEl, "Navigate");

    this.bibleBookTitleEl = this.bibleCenterEl.createEl("span");
    setFixedStyles(this.bibleBookTitleEl, "ss-s-font-size__14px", "ss-s-font-weight__700", "ss-s-color__var-text-normal", "ss-s-white-space__nowrap", "ss-s-overflow__hidden", "ss-s-text-overflow__ellipsis");

    const dot = this.bibleCenterEl.createEl("span");
    dot.textContent = "·";
    setFixedStyles(dot, "ss-s-font-size__13px", "ss-s-color__var-text-muted", "ss-s-opacity__5", "ss-s-flex-shrink__0");

    this.bibleChapterNumEl = this.bibleCenterEl.createEl("span");
    setStyleText(this.bibleChapterNumEl, `font-size:calc(14px * var(--ss-ui-scale, 1)); font-weight:700; color:${this.P}; flex-shrink:0;`);

    this.bibleNavCaret = this.bibleCenterEl.createEl("span");
    this.bibleNavCaret.textContent = "▾";
    setStyleText(this.bibleNavCaret, `
      font-size:calc(10px * var(--ss-ui-scale, 1)); color:${this.P}; opacity:.7; flex-shrink:0;
      display:inline-block;
      transition:transform 0.3s cubic-bezier(0.34,1.56,0.64,1);
    `);

    makeKeyboardClickable(this.bibleCenterEl);
    this.bibleCenterEl.addEventListener("click", (e) => {
      e.stopPropagation();
      this.bibleModeView?.handleHeaderClick();
    });

    // ── RIGHT: α · version pill · settings gear ──────
    const rightBar = bar.createEl("div");
    setFixedStyles(rightBar, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__5px", "ss-s-flex-shrink__0", "ss-s-padding__0-8px", "ss-s-height__100", "ss-s-margin-left__auto", "ss-s-z-index__2");

    // α interlinear toggle — reader mode only
    this.intToggleBtn = rightBar.createEl("button");
    setTooltip(this.intToggleBtn, "Toggle interlinear / verse view");
    setStyleText(this.intToggleBtn, `
      box-sizing:border-box; width:24px; height:24px; padding:0;
      border:1px solid ${this.PM}; border-radius:4px; cursor:pointer;
      font-size:calc(13px * var(--ss-ui-scale, 1)); font-style:italic; font-weight:700;
      font-family:Georgia,serif; line-height:24px; text-align:center;
      flex-shrink:0; transition:background 0.1s,color 0.1s,border-color 0.1s;
      background:transparent; color:#808080;
    `);
    this.intToggleBtn.textContent = "α";
    this.intToggleBtn.addEventListener("mouseenter", () => {
      fixStyle(this.intToggleBtn, "ss-s-color__var-text-normal");
    });
    this.intToggleBtn.addEventListener("mouseleave", () => {
      this.syncToggleBtnStyle();
    });
    this.intToggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.cycleInterlinearState();
    });

    // Version pill — always visible, right-most element
    const verBtn = rightBar.createEl("button");
    verBtn.className = "ss-panel-ver-btn";
    setStyleText(verBtn, `
      box-sizing:border-box; height:24px; padding:0 8px;
      background:${this.P} !important; color:${this.PV} !important; border:none !important; box-shadow:none !important;
      border-radius:4px; cursor:pointer;
      font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700; white-space:nowrap; flex-shrink:0;
      display:flex; align-items:center; gap:2px;
    `);
    this.verLabel = verBtn.createEl("span");
    this.verLabel.className = "ss-panel-ver-label";
    this.verLabel.textContent = this.settings.primaryTranslation;
    const caret = verBtn.createEl("span");
    caret.textContent = "▾";
    setFixedStyles(caret, "ss-s-font-size__8px", "ss-s-opacity__75");

    verBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const dd = this.contentEl.querySelector<HTMLElement>(".ss-panel-ver-dd");
      if (dd) setStyle(dd, "display", styleOf(dd, "display") === "none" ? "block" : "none");
    });

    // ⚙ Settings gear — opens Hyperbible settings tab
    const gearBtn = rightBar.createEl("button");
    setTooltip(gearBtn, "Settings");
    setFixedStyles(gearBtn, "ss-s-box-sizing__border-box", "ss-s-width__22px", "ss-s-height__22px", "ss-s-padding__0", "ss-s-background__transparent-imp", "ss-s-border__none-imp", "ss-s-box-shadow__none-imp", "ss-s-cursor__pointer", "ss-s-color__var-text-muted", "ss-s-flex-shrink__0", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-opacity__0-55", "ss-s-transition__opacity-0-15s-transform-0-2s");
    setHtml(gearBtn, `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`);
    gearBtn.addEventListener("mouseenter", () => {
      fixStyle(gearBtn, "ss-s-opacity__1");
      fixStyle(gearBtn, "ss-s-transform__rotate-30deg");
    });
    gearBtn.addEventListener("mouseleave", () => {
      fixStyle(gearBtn, "ss-s-opacity__0-55");
      fixStyle(gearBtn, "ss-s-transform__rotate-0deg");
    });
    gearBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      (this.app as any).setting?.open?.();
      (this.app as any).setting?.openTabById?.("scripture-scribe");
    });
  }

  // ── Unified navigation stack ──────────────────────────────────────────────

  private pushNav(entry: NavEntry): void {
    // Avoid duplicate consecutive entries
    const top = this.navStack[this.navStack.length - 1];
    if (top) {
      if (top.type === "research" && entry.type === "research" &&
          refToString(top.ref) === refToString(entry.ref)) return;
      if (top.type === "search" && entry.type === "search" &&
          top.query === entry.query) return;
      if (top.type === "bible" && entry.type === "bible") return;
    }
    this.navStack.push(entry);
    if (this.navStack.length > 60) this.navStack.shift();
    this.updateBackBtn();
  }

  /** History entry for the search results on screen: the query they show and how far they're scrolled. */
  private currentSearchEntry(): { type: "search"; query: string; scrollTop?: number } {
    return {
      type: "search",
      query: this.activeSearchQuery || this.searchInput?.value.trim() || "",
      scrollTop: this.searchListEl?.scrollTop ?? 0,
    };
  }

  private updateBackBtn(): void {
    if (!this.backBtn) return;
    setStyle(this.backBtn, "display", this.navStack.length > 0 ? "block" : "none");
  }

  private navigateBack(): void {
    const entry = this.navStack.pop();
    this.updateBackBtn();
    if (!entry) return;

    if (entry.type === "research") {
      // Exit any current mode first
      if (this.bibleMode) this.exitBibleMode();
      if (this.searchMode) this.exitSearch(false);
      this.currentRef = entry.ref;
      void this.setRefInternal(entry.ref, this.currentEditor);
    } else if (entry.type === "search") {
      if (this.bibleMode) this.exitBibleMode();
      // Restore the query, its results and the place in the list
      if (this.searchInput) this.searchInput.value = entry.query;
      void this.runSearch(true).then(() => {
        if (entry.scrollTop && this.searchListEl) this.searchListEl.scrollTop = entry.scrollTop;
      });
    } else if (entry.type === "bible") {
      if (!this.bibleMode) this.enterBibleMode();
      // Navigate to the stored verse in bible mode
      if (entry.ref && this.bibleModeView) {
        void import("./bibleData").then(({ BIBLE_BOOKS }) => {
          const book = BIBLE_BOOKS.find(b => b.name === entry.ref!.book);
          if (book) {
            this.bibleModeView!.goTo(
              book.id,
              entry.ref!.chapter,
              `${entry.ref!.book} ${entry.ref!.chapter}:${entry.ref!.verseStart}`
            );
          }
        });
      }
    }
  }


  private async setRefInternal(ref: ScriptureRef, editor: Editor | null): Promise<void> {
    if (!this.refLbl || !this.contentWrapEl) return;

    if (this.bibleMode && this.bibleModeView) {
      const { BIBLE_BOOKS } = await import("./bibleData");
      const book = BIBLE_BOOKS.find(b => b.name === ref.book);
      if (book) {
        const verseKey = ref.chapterOnly ? undefined : `${ref.book} ${ref.chapter}:${ref.verseStart}`;
        this.bibleModeView.goTo(book.id, ref.chapter, verseKey);
      }
      return;
    }

    this.currentRef = ref;
    const seq = ++this.loadingSeq;

    // Update accent palette for the new book, then sync every header element
    this.updatePalette();
    this.applyLayout();
    if (this.verLabel) {
      setStyle(this.verLabel, "color", this.PV);
      setStyle(this.verLabel.parentElement, "background", this.P);
    }
    setStyle(this.backBtn, "color", this.P);

    this.refLbl.textContent = refToString(ref);
    setStyle(this.refLbl, "color", this.P);
    fixStyle(this.emptyEl, "ss-s-display__none");
    fixStyle(this.contentWrapEl, "ss-s-display__flex");
    if (this.searchMode) this.setSearchDocked(true);
    this.closeSdef();
    this.activeStrongsCard = null;
    this.showGridLoading();
    setHtml(this.verseTextEl, spinnerSVG());
    fixStyle(this.verseTextEl, "ss-s-color__var-text-muted");

    const [verse, words] = await Promise.all([
      getScripture(ref, this.settings),
      fetchInterlinear(ref, this.settings.display.interlinearLanguage),
    ]);

    if (seq !== this.loadingSeq) return;

    fixStyle(this.verseTextEl, "ss-s-color__var-text-normal");
    this.renderVerseText(this.verseTextEl, verse.formattedText ?? verse.text);
    this.verLabel.textContent = verse.version;

    const srcEl = this.contentEl.querySelector<HTMLElement>(".ss-panel-src")!;
    const offlineEl = this.contentEl.querySelector<HTMLElement>(".ss-panel-offline")!;
    srcEl.textContent = sourceLabel(verse);
    fixStyle(offlineEl, "ss-s-display__none");
    fixStyle(this.footEl, "ss-s-display__flex");

    this.renderGrid(words);
    this.renderCrossRefs(ref);
    this.renderBacklinks(ref);
  }

  // ── Bible mode toggle ─────────────────────────────────────────────────────

  private toggleBibleMode(): void {
    if (this.bibleMode) this.exitBibleMode();
    else this.enterBibleMode();
  }

  private enterBibleMode(): void {
    // Push current state onto nav stack before switching
    if (this.searchMode) {
      const entry = this.currentSearchEntry();
      if (entry.query) this.pushNav(entry);
    } else if (this.currentRef) {
      this.pushNav({ type: "research", ref: this.currentRef });
    }

    this.bibleMode = true;

    // Swap icon → open-bible, full opacity
    setHtml(this.bibleToggleBtn, openBibleSvg(32));
    setTooltip(this.bibleToggleBtn, "Back to Reader");
    fixStyle(this.bibleToggleBtn, "ss-s-opacity__1");

    // Show bible center (book·chapter), hide reader-mode elements in header
    fixStyle(this.bibleCenterEl, "ss-s-display__flex");
    fixStyle(this.readerCenterEl, "ss-s-display__none");
    fixStyle(this.intToggleBtn, "ss-s-display__none");

    // Hide reader body elements (including morphPanel — fix #6)
    fixStyle(this.searchBarEl, "ss-s-display__none");
    fixStyle(this.searchResultsEl, "ss-s-display__none");
    fixStyle(this.emptyEl, "ss-s-display__none");
    fixStyle(this.contentWrapEl, "ss-s-display__none");
    // The magnifier beside the Bible icon opens search here; it starts closed.
    this.bibleSearchVisible = false;
    this.bibleSearchBtn?.addClass("is-shown");
    this.bibleSearchBtn?.removeClass("is-active");
    // Always close the morph panel when entering Bible mode
    if (this.morphPanelOpen) {
      this.morphPanelOpen = false;
      fixStyle(this.morphPanelEl, "ss-s-display__none");
    }

    // Show bible container
    setFixedStyles(this.bibleModeEl, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-flex__1", "ss-s-overflow__hidden", "ss-s-min-height__0");

    if (!this.bibleModeView) {
      this.bibleModeView = new BibleModeView(this.app, this.bibleModeEl, this.settings);

      // Wire verse gesture callbacks → research mode
      this.bibleModeView.onOpenResearch = (verseKeyOrSearch: string, withInterlinear?: boolean, highlightWord?: string) => {
        this.exitBibleMode();

        if (verseKeyOrSearch.startsWith("search:")) {
          const parts = verseKeyOrSearch.split(":");
          const query = parts[1] ?? "";
          const isOriginal = parts[2] === "original";
          if (this.searchInput) {
            this.searchInput.value = query;
            void this.runSearch();
            if (isOriginal) this.searchInput.placeholder = `Searching "${query}" in glosses…`;
          }
        } else {
          const parsed = parseScriptureRefs(verseKeyOrSearch);
          if (parsed.length) {
            if (withInterlinear && this.interlinearState === "off") {
              this.cycleInterlinearState();
            }
            void this.setRef(parsed[0], this.currentEditor);

            // ✅ Auto-activate card matching the tapped word.
            // KJV surface forms and interlinear glosses often diverge
            // (e.g. KJV "righteous" vs gloss "being unrighteous", or
            // KJV "love" vs gloss "loving"), so we try progressively
            // looser match strategies before giving up.
            if (highlightWord) {
              setTimeout(() => {
                const cards = this.gridEl.querySelectorAll<HTMLElement>('.ss-word-card');
                const clean = (s: string) =>
                  s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
                // Strip common English inflection suffixes for stem comparison
                const stem = (w: string) =>
                  w.replace(/(ingly|ness|ful|less|tion|sion|ment|edly|ing|ed|er|est|ly|s)$/, "");

                const cleanTarget = clean(highlightWord);
                const stemTarget  = stem(cleanTarget);

                const hits = (eng: string, orig: string): boolean => {
                  if (!cleanTarget) return false;
                  // 1. Exact whole-field match
                  if (eng === cleanTarget || orig === cleanTarget) return true;
                  // 2. Substring: the KJV word appears inside the gloss
                  //    ("righteous" inside "unrighteous", "holy" inside "being holy")
                  if (eng.includes(cleanTarget)) return true;
                  // 3. Reverse substring: gloss is contained in the KJV word
                  //    ("dark" inside "darkness") — require min 3 chars to avoid noise
                  if (eng.length > 3 && cleanTarget.includes(eng)) return true;
                  // 4. Stem both whole field
                  const stemEng = stem(eng);
                  if (stemEng.length > 2 && stemEng === stemTarget) return true;
                  // 5. Try each individual word in a multi-word gloss
                  //    ("being righteous still" → check "righteous")
                  for (const w of eng.split(/\s+/)) {
                    const cw = clean(w);
                    if (cw === cleanTarget) return true;
                    const sw = stem(cw);
                    if (sw.length > 2 && sw === stemTarget) return true;
                  }
                  return false;
                };

                for (const card of Array.from(cards)) {
                  const eng  = clean(card.querySelector('.ss-card-english')?.textContent ?? "");
                  const orig = clean(card.querySelector('.ss-card-orig')?.textContent ?? "");
                  if (hits(eng, orig)) {
                    card.scrollIntoView({ block: "center", behavior: "smooth" });
                    setTimeout(() => card.click(), 250);
                    break;
                  }
                }
              }, 450);
            }
          }
        }
      };
    }
    // Wire bible mode to update the shared header elements
    this.bibleModeView.updateHeaderExternal(
      this.bibleBookTitleEl,
      this.bibleChapterNumEl,
      this.bibleNavCaret
    );

    // When the Bible mode book changes, re-theme the readingPanel header elements
    // that are styled with the current book color (back arrow, chapter num, caret).
    this.bibleModeView.onPaletteChange = (P, PL, PM, PD) => {
      setStyle(this.bibleChapterNumEl, "color", P);
      setStyle(this.bibleNavCaret, "color", P);
      setStyle(this.backBtn, "color", P);

      // ✅ Sync header version pill & interlinear toggle to current book palette
      if (this.verLabel) {
        setStyle(this.verLabel, "color", textOnVividFor(P));
        setStyle(this.verLabel.parentElement, "background", P);
      }
      setStyle(this.intToggleBtn, "border-color", PM);
      // Delegate full icon+color sync to the state-aware helper
      this.syncToggleBtnStyle();
    };

    // ✅ Kick the palette callback once immediately so the header colors
    // reflect the bible mode's CURRENT position (not the research ref) the
    // moment you toggle in — without navigating bible mode anywhere.
    this.bibleModeView.firePaletteChange();
  }

  private exitBibleMode(): void {
    this.bibleModeView?.clearTextSelection();
    this.bibleMode = false;

    // Swap icon → research-bible, muted
    setHtml(this.bibleToggleBtn, researchBibleSvg(32));
    setTooltip(this.bibleToggleBtn, "Open Bible");
    fixStyle(this.bibleToggleBtn, "ss-s-opacity__0-75");

    // Hide bible center, restore reader header elements
    fixStyle(this.bibleCenterEl, "ss-s-display__none");
    fixStyle(this.readerCenterEl, "ss-s-display__flex");
    fixStyle(this.intToggleBtn, "ss-s-display__flex");

    // Hide bible container and its search button
    fixStyle(this.bibleModeEl, "ss-s-display__none");
    this.bibleSearchVisible = false;
    this.bibleSearchBtn?.removeClass("is-shown");
    this.bibleSearchBtn?.removeClass("is-active");

    // ✅ Re-sync header palette to current research mode book
    this.updatePalette();
    this.applyLayout();
    if (this.verLabel) {
      setStyle(this.verLabel, "color", this.PV);
      setStyle(this.verLabel.parentElement, "background", this.P);
    }
    setStyle(this.backBtn, "color", this.P);

    // Restore reader body elements (morph panel stays closed after Bible mode)
    fixStyle(this.searchBarEl, "ss-s-display__flex");
    if (this.searchMode) {
      fixStyle(this.searchResultsEl, "ss-s-display__flex");
      // Results that were sharing the panel keep sharing it with the verse.
      if (this.searchDocked && this.currentRef) fixStyle(this.contentWrapEl, "ss-s-display__flex");
      else this.setSearchDocked(false);
    } else if (this.currentRef) {
      fixStyle(this.contentWrapEl, "ss-s-display__flex");
    } else {
      fixStyle(this.emptyEl, "ss-s-display__flex");
    }
  }

  private buildVersionDropdown(root: HTMLElement): void {
    // The dropdown is appended to root (contentEl) as position:absolute.
    // It anchors right:8px and appears just below the header (~40px).
    // We query it by class name when the version button is clicked.
    const dd = root.createEl("div");
    dd.className = "ss-panel-ver-dd";
    setFixedStyles(dd, "ss-s-display__none", "ss-s-position__absolute", "ss-s-top__38px", "ss-s-right__8px", "ss-s-background__var-background-primary", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__6px", "ss-s-box-shadow__0-4px-16px-rgba-0-0-0-0-18", "ss-s-z-index__500", "ss-s-min-width__110px", "ss-s-overflow__hidden");
    this.populateVersionDropdown(dd);
    document.addEventListener("click", () => { fixStyle(dd, "ss-s-display__none"); });
  }

  private populateVersionDropdown(dd: HTMLElement): void {
    fillVersionMenu(dd, this.settings.primaryTranslation, (v) => { void (async () => {
        fixStyle(dd, "ss-s-display__none");
        this.settings.primaryTranslation = v;
        this.verLabel.textContent = v;
        await this.onSaveSettings();
        this.populateVersionDropdown(dd); // move the check mark

        // Bible mode: reload current chapter verse text in new version
        if (this.bibleMode && this.bibleModeView) {
          this.bibleModeView.settings = this.settings;
          const pos = this.bibleModeView.getPosition();
          this.bibleModeView.goTo(pos.bookId, pos.chapter);
          return;
        }

        // Reader mode: reload verse text only (not interlinear —
        // interlinear is always the original language, unaffected by translation)
        if (this.currentRef) {
          const srcEl = this.contentEl.querySelector<HTMLElement>(".ss-panel-src");
          const verseText = this.verseTextEl;
          if (verseText) {
            const { getScripture } = await import("./fetcher");
            const verse = await getScripture(this.currentRef, this.settings);
            this.renderVerseText(verseText, verse.formattedText ?? verse.text);
            if (this.verLabel) this.verLabel.textContent = verse.version;
            if (srcEl) srcEl.textContent = sourceLabel(verse);
          }
        }
    })(); }, () => this.currentRef);
  }

  private buildEmptyState(root: HTMLElement): void {
    this.emptyEl = root.createEl("div");
    setFixedStyles(this.emptyEl, "ss-s-flex__1", "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-padding__24px-16px", "ss-s-color__var-text-muted", "ss-s-text-align__center");

    const iconWrap = this.emptyEl.createEl("div");
    setStyleText(iconWrap, `margin-bottom:14px; opacity:0.22; color:${this.P};`);
    setHtml(iconWrap, scrollSvg(108));

    const title = this.emptyEl.createEl("div");
    setFixedStyles(title, "ss-s-font-size__13px", "ss-s-font-weight__600", "ss-s-margin-bottom__6px", "ss-s-color__var-text-normal");
    title.textContent = "No reference selected";

    const sub = this.emptyEl.createEl("div");
    setFixedStyles(sub, "ss-s-font-size__11px", "ss-s-line-height__1-7", "ss-s-opacity__75", "ss-s-margin-bottom__20px");
    setHtml(sub, `Hover a scripture reference in your note to load it here.<br>
      <span style="opacity:.6;font-size:calc(10px * var(--ss-ui-scale, 1));">Or type a verse above — try <em>John 3:16</em></span>`);

    // ── Verse of the Day — full display card ──────────────────────────────────
    if (this.settings.verseOfTheDay?.enabled !== false) {
      const votd = getVerseOfTheDay(this.settings.verseOfTheDay?.algorithm);
      const votdRef = this.votdRef();
      const verseKey = votdRef ? `${votdRef.book} ${votdRef.chapter}:${votdRef.verseStart}` : "";

      const card = this.emptyEl.createEl("div");
      setStyleText(card, `
        width:100%; max-width:280px;
        background:${this.P}14;
        border:1px solid ${this.P}30;
        border-radius:10px;
        padding:14px 16px 12px;
        cursor:pointer;
        text-align:left;
        transition:background 0.15s, border-color 0.15s, transform 0.1s;
      `);
      card.addEventListener("mouseenter", () => {
        setStyle(card, "background", `${this.P}24`);
        setStyle(card, "border-color", `${this.P}55`);
        fixStyle(card, "ss-s-transform__scale-1-01");
      });
      card.addEventListener("mouseleave", () => {
        setStyle(card, "background", `${this.P}14`);
        setStyle(card, "border-color", `${this.P}30`);
        clearStyle(card, "transform");
      });
      card.addEventListener("click", () => this.showVerseOfTheDay(true));

      // Header row: TODAY chip + tag
      const header = card.createEl("div");
      setFixedStyles(header, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__7px", "ss-s-margin-bottom__10px");
      const chip = header.createEl("span");
      chip.textContent = "TODAY";
      setStyleText(chip, `
        font-size:calc(8px * var(--ss-ui-scale, 1)); font-weight:800; letter-spacing:.1em;
        background:${this.P}; color:white;
        border-radius:4px; padding:2px 6px; flex-shrink:0;
      `);
      const tag = header.createEl("span");
      tag.textContent = votd.tag;
      setStyleText(tag, `font-size:calc(10px * var(--ss-ui-scale, 1)); color:${this.P}; font-weight:600; opacity:0.85;`);

      // Verse text — the whole point. The Bible loads shortly after startup, so fill it in when ready.
      const text = card.createEl("div");
      setFixedStyles(text, "ss-s-font-size__12px", "ss-s-line-height__1-65", "ss-s-color__var-text-normal", "ss-s-font-style__italic", "ss-s-margin-bottom__10px");
      void ensureKJVData().then(() => {
        const verseText = (getKJVData())[verseKey] ?? "";
        text.textContent = verseText ? `"${verseText.length > 180 ? verseText.slice(0, 177) + "…" : verseText}"` : "";
      });

      // Reference line
      const ref = card.createEl("div");
      ref.textContent = `— ${votdRef ? refToString(votdRef) : `${votd.book} ${votd.chapter}:${votd.verse}`}`;
      setStyleText(ref, `
        font-size:calc(10.5px * var(--ss-ui-scale, 1)); font-weight:600;
        color:${this.P}; opacity:0.9;
        text-align:right;
      `);

      this.emptyEl.appendChild(card);
    }
  }

  private buildContentWrap(root: HTMLElement): void {
    this.contentWrapEl = root.createEl("div");
    // Ensure the entire pane is naturally scrollable
    setFixedStyles(this.contentWrapEl, "ss-s-display__none", "ss-s-flex-direction__column", "ss-s-flex__1", "ss-s-overflow-y__auto", "ss-s-min-height__0", "ss-s-overscroll-behavior__contain");

    // Rubber-band overscroll: brief squash+bounce when hitting top/bottom on the main pane
    let rbTimer: ReturnType<typeof setTimeout> | null = null;
    this.contentWrapEl.addEventListener("scroll", () => {
      const el = this.contentWrapEl;
      if (rbTimer) return;
      const atTop = el.scrollTop <= 0;
      const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      if (atTop || atBottom) {
        rbTimer = setTimeout(() => { rbTimer = null; }, 400);
        const dir = atTop ? 1 : -1;
        fixStyle(el, "ss-s-transition__transform-0-18s-cubi-5a7578");
        setStyle(el, "transform", `translateY(${dir * 6}px) scaleY(0.985)`);
        setTimeout(() => {
          fixStyle(el, "ss-s-transition__transform-0-28s-cubi-e2c902");
          fixStyle(el, "ss-s-transform__translatey-0-scaley-1");
        }, 180);
      }
    }, { passive: true });

    // ── Interlinear section ───────────────────────────────────────
    this.intSection = this.contentWrapEl.createEl("div");
    setFixedStyles(this.intSection, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-flex-shrink__0", "ss-s-border-bottom__1px-solid-var-backgr-09707f");

    this.intLbl = this.intSection.createEl("div");
    setStyleText(this.intLbl, `
      padding:3px 10px; font-size:calc(9px * var(--ss-ui-scale, 1)); font-weight:700; letter-spacing:.08em;
      text-transform:uppercase; color:${this.P};
      background:var(--background-secondary);
      border-bottom:1px solid var(--background-modifier-border);
      flex-shrink:0;
    `);
    this.intLbl.textContent = "Interlinear";

    // Auto-fit word grid
    this.gridEl = this.intSection.createEl("div");
    this.gridEl.className = "ss-panel-grid";
    setFixedStyles(this.gridEl, "ss-s-display__flex", "ss-s-flex-wrap__wrap", "ss-s-align-content__flex-start", "ss-s-gap__5px", "ss-s-padding__8px");

    // Horizontal swipe on the interlinear grid → navigate verses
    this.wireGridSwipeNav(this.gridEl);

    // ── Strong's definition drawer — sits between interlinear and verse ───────
    this.sdefEl = this.contentWrapEl.createEl("div");
    this.sdefEl.className = "ss-panel-sdef";
    setStyleText(this.sdefEl, `
      display:none; margin:0 8px 8px; border-radius:7px;
      padding:8px 10px; background:${this.PL};
      border:1px solid ${this.PM}; flex-shrink:0;
    `);

    // ── Backlinks section — notes in your vault that cite this verse ──────────
    this.backlinkEl = this.contentWrapEl.createEl("div");
    this.backlinkEl.className = "ss-panel-backlinks";
    setFixedStyles(this.backlinkEl, "ss-s-display__none", "ss-s-flex-shrink__0");

    // ── Cross-reference section — between Backlinks and verse ───────────
    this.xrefEl = this.contentWrapEl.createEl("div");
    this.xrefEl.className = "ss-panel-xref";
    setFixedStyles(this.xrefEl, "ss-s-display__none", "ss-s-flex-shrink__0");

    // ── Verse section ─────────────────────────────────────────────
    this.verseSection = this.contentWrapEl.createEl("div");
    setFixedStyles(this.verseSection, "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-flex-shrink__0");

    const verseLbl = this.verseSection.createEl("div");
    setFixedStyles(verseLbl, "ss-s-padding__3px-10px", "ss-s-font-size__9px", "ss-s-font-weight__700", "ss-s-letter-spacing__08em", "ss-s-text-transform__uppercase", "ss-s-color__var-text-muted", "ss-s-background__var-background-secondary", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-flex-shrink__0");
    verseLbl.textContent = "Verse";

    this.verseTextEl = this.verseSection.createEl("div");
    setFixedStyles(this.verseTextEl, "ss-s-padding__12px-14px-6px", "ss-s-font-size__14px", "ss-s-line-height__1-85", "ss-s-color__var-text-normal", "ss-s-user-select__text", "ss-s-webkit-user-select__text");

    // Double-tap on the verse text → switch to Bible mode at that verse
    let tapTimer: ReturnType<typeof setTimeout> | null = null;
    this.verseTextEl.addEventListener("click", (e) => {
      // Ignore if user is actively highlighting text to drag/copy
      if (window.getSelection()?.toString().length) return;
      if (tapTimer) {
        clearTimeout(tapTimer);
        tapTimer = null;
        // Double-tap detected — flash the verse text then navigate
        if (!this.currentRef) return;
        this.flashVerseText(this.verseTextEl, () => {
          if (!this.bibleMode) this.enterBibleMode();
          void import("./bibleData").then(({ BIBLE_BOOKS }) => {
            const book = BIBLE_BOOKS.find(b => b.name === this.currentRef!.book);
            if (book && this.bibleModeView) {
              const verseKey = `${this.currentRef!.book} ${this.currentRef!.chapter}:${this.currentRef!.verseStart}`;
              this.bibleModeView.goTo(book.id, this.currentRef!.chapter, verseKey);
            }
          });
        });
      } else {
        tapTimer = setTimeout(() => { tapTimer = null; }, 320);
      }
    });

    this.footEl = this.verseSection.createEl("div");
    setFixedStyles(this.footEl, "ss-s-flex-shrink__0", "ss-s-display__none", "ss-s-justify-content__space-between", "ss-s-align-items__center", "ss-s-padding__3px-12px-5px", "ss-s-font-size__10px", "ss-s-color__var-text-muted", "ss-s-border-top__1px-solid-var-backgr-09707f");
    setHtml(this.footEl, `
      <span class="ss-panel-src"></span>
      <span class="ss-panel-offline" style="display:none;color:var(--text-error);">⚠ Offline – KJV</span>
    `);

    this.applyLayout();
  }

  // ── Layout ────────────────────────────────────────────────────────────────

  /** Determines if the current ref is an OT book */
  private get isOT(): boolean {
    if (!this.currentRef) return false;
    return OT_BOOKS.has(this.currentRef.book);
  }

  /** Cycle the interlinear state and re-render */
  private cycleInterlinearState(): void {
    // The open word card, so it can follow into the other language (Hebrew <-> Greek).
    const selectedCard = this.activeStrongsCard && styleOf(this.sdefEl, "display") !== "none" ? this.activeStrongsCard : null;
    const cards = Array.from(this.gridEl?.children ?? []);
    const selectedIndex = selectedCard ? cards.indexOf(selectedCard) : -1;
    let selection = selectedIndex >= 0
      ? { word: this.gridWords[selectedIndex], index: selectedIndex, count: cards.length }
      : null;
    // Old Testament books cycle Hebrew -> Greek -> off -> Hebrew, so the selection is carried
    // across the "off" step until the grid comes back.
    selection ??= this.carriedSelection;
    this.carriedSelection = null;
    if (this.isOT) {
      // OT: off -> MT -> LXX -> off
      if      (this.interlinearState === "off") this.interlinearState = "MT";
      else if (this.interlinearState === "MT")  this.interlinearState = "LXX";
      else                                       this.interlinearState = "off";
    } else {
      // NT: off -> LXX (Greek) -> off
      if (this.interlinearState === "off") this.interlinearState = "LXX";
      else                                  this.interlinearState = "off";
    }
    // Remember which icon was last shown while active
    if (this.interlinearState === "MT")  this.lastInterlinearIcon = "\u05d0";
    if (this.interlinearState === "LXX") this.lastInterlinearIcon = "\u03b1";
    this.applyLayout();
    if (this.interlinearState === "off") this.carriedSelection = selection;
    if (this.currentRef && this.interlinearState !== "off") {
      // Re-fetch interlinear for the selected mode
      const lang = this.interlinearState === "MT" ? "hebrew" : "greek";
      void fetchInterlinear(this.currentRef, lang === "greek" ? "greek" : "hebrew", this.interlinearState === "LXX" ? "LXX" : "KJV")
        .then(words => {
          this.renderGrid(words);
          if (selection) void this.followSelection(selection.word, selection.index, selection.count);
        });
    }
  }

  /**
   * After switching between Hebrew and Greek, open the card for the same word in the new language
   * (see wordBridge.ts), or close the old language's card when no word matches.
   */
  private async followSelection(word: InterlinearWord, index: number, count: number): Promise<void> {
    const shown = this.gridWords;
    const match = await findParallelWord(word, index, count, shown);
    if (shown !== this.gridWords) return; // the grid changed again while matching
    const card = match >= 0 ? this.gridEl.children[match] as HTMLElement | undefined : undefined;
    this.activeStrongsCard = null; // the old card left with the old grid
    if (!card) { this.closeSdef(); return; }
    card.scrollIntoView({ block: "nearest", behavior: "smooth" });
    this.handleCardClick(card, card.dataset.strongs ?? "", card.dataset.morph);
  }

  /** Sync the toggle button's icon and color to current state */
  private syncToggleBtnStyle(): void {
    switch (this.interlinearState) {
      case "MT":
        this.intToggleBtn.textContent = "\u05d0"; // Aleph
        setTooltip(this.intToggleBtn, "Interlinear: Hebrew MT (click for LXX)");
        setStyle(this.intToggleBtn, "background", this.P);
        setStyle(this.intToggleBtn, "color", this.PL);
        setStyle(this.intToggleBtn, "border-color", this.P);
        break;
      case "LXX":
        this.intToggleBtn.textContent = "\u03b1"; // Alpha
        this.intToggleBtn.title = this.isOT
          ? "Interlinear: Greek LXX (click to turn off)"
          : "Interlinear: Greek NT (click to turn off)";
        setStyle(this.intToggleBtn, "background", this.P);
        setStyle(this.intToggleBtn, "color", this.PL);
        setStyle(this.intToggleBtn, "border-color", this.P);
        break;
      default: // "off" — icon matches current book (aleph for OT, alpha for NT)
        this.intToggleBtn.textContent = this.isOT ? "\u05d0" : "\u03b1";
        this.intToggleBtn.title = this.isOT
          ? "Toggle interlinear (tap: MT Hebrew א → LXX Greek α)"
          : "Toggle interlinear (Greek α)";
        fixStyle(this.intToggleBtn, "ss-s-background__transparent");
        setStyle(this.intToggleBtn, "color", this.P);   // accent, not gray
        setStyle(this.intToggleBtn, "border-color", this.PM);
        break;
    }
  }

  private applyLayout(): void {
    if (this.interlinearState !== "off") {
      fixStyle(this.intSection, "ss-s-display__flex");
      fixStyle(this.verseSection, "ss-s-order__0");
    } else {
      fixStyle(this.intSection, "ss-s-display__none");
      fixStyle(this.verseSection, "ss-s-order__1");
    }
    this.syncToggleBtnStyle();
  }

  // ── Grid ──────────────────────────────────────────────────────────────────

  private showGridLoading(): void {
    setFixedStyles(this.gridEl, "ss-s-display__flex", "ss-s-flex-wrap__wrap", "ss-s-align-content__flex-start", "ss-s-gap__5px", "ss-s-padding__8px");
    this.gridEl.empty();
    for (let i = 0; i < 8; i++) this.gridEl.appendChild(skeletonCard());
  }

  private renderGrid(words: InterlinearWord[]): void {
    const filtered = words.filter(w => w.original && w.original !== "—");

    if (!filtered.length) {
      this.gridWords = [];
      setFixedStyles(this.gridEl, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__center", "ss-s-padding__16px", "ss-s-font-size__11px", "ss-s-color__var-text-muted", "ss-s-text-align__center");
      setHtml(this.gridEl, `
        No interlinear data for this verse.<br>
        <span style="font-size:calc(10px * var(--ss-ui-scale, 1));opacity:.7;margin-top:4px;display:block;">
          Requires internet or offline data files.
        </span>
      `);
      return;
    }

    setFixedStyles(this.gridEl, "ss-s-display__flex", "ss-s-flex-wrap__wrap", "ss-s-align-content__flex-start", "ss-s-gap__5px", "ss-s-padding__8px");
    this.gridEl.empty();
    this.gridWords = filtered;
    for (const word of filtered) this.gridEl.appendChild(this.buildWordCard(word));

    // Auto-activate card if coming from a Strong's search
    if (this.pendingStrongsHighlight) {
      const pending = this.pendingStrongsHighlight;
      this.pendingStrongsHighlight = null;
      const target = this.gridEl.querySelector<HTMLElement>(`[data-strongs="${pending}"]`);
      console.debug(`Hyperbible: auto-activate ${pending} → found=${!!target}`);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ block: "nearest", behavior: "smooth" });
          this.handleCardClick(target, pending);
        }, 200);
      }
    }
  }

  private buildWordCard(word: InterlinearWord): HTMLElement {
    const isHeb = word.language === "hebrew";
    const card = document.createElement("div");


    card.className = "ss-word-card";
    setFixedStyles(card, "ss-s-text-align__center", "ss-s-background__var-background-secondary", "ss-s-border-radius__6px", "ss-s-padding__6px-8px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__2px", "ss-s-transition__border-color-0-15s-b-454588", "ss-s-cursor__pointer", "ss-s-transform-origin__center", "ss-s-user-select__text", "ss-s-webkit-user-select__text");

    if (this.settings.display.cardShowEnglish !== false && word.english) {
      const el = document.createElement("div");
      el.textContent = word.english;
      el.className = "ss-card-english";
      // Use theme-aware color so it reads on both light and dark card backgrounds
      setFixedStyles(el, "ss-s-font-size__10px", "ss-s-color__var-text-normal", "ss-s-line-height__1-3", "ss-s-word-break__break-word", "ss-s-transition__color-0-15s");
      card.appendChild(el);
    }

    const origEl = document.createElement("div");
    origEl.textContent = word.original;
    origEl.className = "ss-card-orig";
    // Unselected: purple accent — distinguishes original language from gloss
    setStyleText(origEl, `
      font-size:${isHeb ? "15px" : "13px"};
      color:${this.PM};
      font-style:${isHeb ? "normal" : "italic"};
      direction:${isHeb ? "rtl" : "ltr"};
      font-family:${isHeb ? "Georgia,serif" : "inherit"};
      line-height:1.4; transition:color 0.15s;
    `);
    card.appendChild(origEl);

    if (this.settings.display.cardShowTranslit !== false && word.transliteration) {
      const el = document.createElement("div");
      el.textContent = word.transliteration;
      el.className = "ss-card-translit";
      setFixedStyles(el, "ss-s-font-size__8-5px", "ss-s-color__var-text-muted", "ss-s-word-break__break-word", "ss-s-line-height__1-2", "ss-s-transition__color-0-15s");
      card.appendChild(el);
    }

    if (word.strongsNum) {
      // Always store the dataset attr so click-for-definition still works
      card.dataset.strongs = word.strongsNum.replace(/([GH]\d+)[A-Za-z]$/, "$1");

      if (this.settings.display.cardShowStrongs !== false) {
        const numEl = document.createElement("div");
        numEl.textContent = word.strongsNum;
        numEl.className = "ss-card-strongs";
        setStyleText(numEl, `
          font-size:calc(8px * var(--ss-ui-scale, 1)); color:${this.PM};
          font-weight:700; margin-top:1px; transition:color 0.15s;
          opacity:0.75;
        `);
        card.appendChild(numEl);
      }
    }

    if (word.morph) {
      card.dataset.morph = word.morph;
      if (this.settings.morphology.enabled) {
        const mEl = document.createElement("div");
        // Beginner depth labels the tile in everyday words ("doing word"); otherwise the code.
        const beginnerLabel = this.settings.morphology.grammarLevel === "beginner" ? tileLabel(word.morph) : null;
        mEl.textContent = beginnerLabel ?? word.morph;
        const reading = readGrammar(word.morph, word.english);
        if (reading) setTooltip(mEl, scholarLine(reading));
        mEl.className = "ss-card-morph";
        setStyleText(mEl, `
          font-size:calc(8px * var(--ss-ui-scale, 1)); color:${this.PM}; font-weight:700;
          opacity:0.8; margin-top:2px; transition:color 0.15s;
        `);
        card.appendChild(mEl);
      }
    }

    card.title = word.strongsNum
      ? `${word.strongsNum} — click for definition`
      : word.english || word.transliteration || "";

    // ── Hover: purple fill, white text labels ─────────────────────────────
    card.addEventListener("mouseenter", () => {
      if (this.activeStrongsCard !== card) {
        setStyle(card, "border-color", this.P);
        setStyle(card, "background", this.P);
        setStyle(card, "box-shadow", `0 2px 8px ${this.P}55`);
        setStyle(card.querySelector<HTMLElement>(".ss-card-english"), "color", this.PV);  // PV = white for dark bases, dark for bright
        setStyle(card.querySelector<HTMLElement>(".ss-card-orig"), "color", this.PV);  // PV = dark for bright fills, white for dark
        setStyle(card.querySelector<HTMLElement>(".ss-card-translit"), "color", this.PV === "#ffffff" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)");
        setStyle(card.querySelector<HTMLElement>(".ss-card-strongs"), "color", this.PV === "#ffffff" ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.4)");
      }
    });
    card.addEventListener("mouseleave", () => {
      if (this.activeStrongsCard !== card) {
        this.resetCardColors(card);
      }
    });
    makeKeyboardClickable(card);
    // Long-press: put this word and its address into the note (a swipe still changes verse).
    onLongPress(card, () => this.insertWordIntoNote(word));
    card.addEventListener("click", (e) => {
      // Don't trigger card if the user is just trying to drag-select text
      if (window.getSelection()?.toString().length) return;
      e.stopPropagation();
      this.handleCardClick(card, word.strongsNum || "", word.morph);
    });
    return card;
  }

  /** Reset card to unselected visual state */
  private resetCardColors(card: HTMLElement): void {
    fixStyle(card, "ss-s-border-color__var-background-modif-790e7b");
    fixStyle(card, "ss-s-background__var-background-secondary");
    fixStyle(card, "ss-s-box-shadow__none");
    fixStyle(card.querySelector<HTMLElement>(".ss-card-english"), "ss-s-color__var-text-normal");
    setStyle(card.querySelector<HTMLElement>(".ss-card-orig"), "color", this.PM);
    fixStyle(card.querySelector<HTMLElement>(".ss-card-translit"), "ss-s-color__var-text-muted");
    setStyle(card.querySelector<HTMLElement>(".ss-card-strongs"), "color", this.PM);
  }

  /** Apply selected visual state */
  private selectCardColors(card: HTMLElement): void {
    setStyle(card, "border-color", this.P);
    setStyle(card, "background", this.PL);
    setStyle(card, "box-shadow", `0 2px 10px ${this.P}33`);
    // PL is a light tint — use PX (contrast-safe dark accent) so text is readable
    fixStyle(card.querySelector<HTMLElement>(".ss-card-english"), "ss-s-color__1a1a1a");
    setStyle(card.querySelector<HTMLElement>(".ss-card-orig"), "color", this.PX);  // dark-readable accent on light bg
    fixStyle(card.querySelector<HTMLElement>(".ss-card-translit"), "ss-s-color__666");
    setStyle(card.querySelector<HTMLElement>(".ss-card-strongs"), "color", this.PX);
    setStyle(card.querySelector<HTMLElement>(".ss-card-morph"), "color", this.PX);  // morph tag on light bg
  }

  // ── Strong's drawer ───────────────────────────────────────────────────────

  /** Long-press on a word card: insert the word and its address into the note at the cursor. */
  private insertWordIntoNote(word: InterlinearWord): void {
    const ed = this.getBestEditor();
    if (!ed || !this.currentRef) { new Notice("Hyperbible: open a note first, then long-press the word again."); return; }
    const source = word.language === "greek" && OT_BOOKS.has(this.currentRef.book) ? "LXX" : undefined;
    void embedWord(ed, word, this.currentRef, source);
  }

  private handleCardClick(card: HTMLElement, strongsNum: string, morph?: string): void {
    // Toggle off if same card clicked again
    if (this.activeStrongsCard === card && styleOf(this.sdefEl, "display") !== "none") {
      // Deselect spring
      fixStyle(card, "ss-s-animation__none");
      void card.offsetWidth;
      fixStyle(card, "ss-s-animation__ss-card-deselect-0-2-cc457f");
      this.closeSdef();
      return;
    }
    // Deselect previous card
    if (this.activeStrongsCard && this.activeStrongsCard !== card) {
      fixStyle(this.activeStrongsCard, "ss-s-animation__none");
      void this.activeStrongsCard.offsetWidth;
      fixStyle(this.activeStrongsCard, "ss-s-animation__ss-card-deselect-0-2-e2d221");
      this.resetCardColors(this.activeStrongsCard);
    }
    this.activeStrongsCard = card;
    // Select spring bounce
    fixStyle(card, "ss-s-animation__none");
    void card.offsetWidth;
    fixStyle(card, "ss-s-animation__ss-card-select-0-38s-c9117e");
    this.selectCardColors(card);
    if (strongsNum || morph) void this.showSdef(strongsNum, morph, card.querySelector(".ss-card-english")?.textContent ?? undefined);
  }

  private closeSdef(): void {
    fixStyle(this.sdefEl, "ss-s-display__none");
    if (this.activeStrongsCard) {
      this.resetCardColors(this.activeStrongsCard);
      this.activeStrongsCard = null;
    }
  }

  private async showSdef(strongsNum: string, morph?: string, gloss?: string): Promise<void> {
    // Reset touch state on navigation
    this.touchActive = false;
    if (this.touchTimer) { clearTimeout(this.touchTimer); this.touchTimer = null; }
    fixStyle(this.sdefEl, "ss-s-display__block");
    setStyle(this.sdefEl, "background", this.PL);
    setStyle(this.sdefEl, "border-color", this.PM);
    this.sdefEl.empty();

    // ── Header: num + original + toggle + speaker + close ───────────────────
    const hdr = this.sdefEl.createEl("div");
    setFixedStyles(hdr, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__4px", "ss-s-margin-bottom__6px");

    const lbl = hdr.createEl("div");
    setStyleText(lbl, `
      flex:1; min-width:0; font-size:calc(10px * var(--ss-ui-scale, 1)); color:${this.PX}; font-weight:700; line-height:1.4;
      cursor:pointer; text-decoration:underline; text-decoration-style:dotted;
      text-underline-offset:2px;
    `);
    setTooltip(lbl, `Search for ${strongsNum}`);
    lbl.textContent = `${strongsNum} · loading…`;
    // Tap the strongs number header → run a search for it
    lbl.addEventListener("click", (e) => {
      e.stopPropagation();
      this.searchInput.value = strongsNum;
      void this.runSearch();
    });

    const toggleBtn = hdr.createEl("button");
    setStyleText(toggleBtn, `
      background:none; border:none; box-shadow:none; outline:none;
      cursor:pointer; font-size:calc(9px * var(--ss-ui-scale, 1)); font-weight:700; color:${this.PX};
      padding:0; line-height:1; flex-shrink:0;
      text-decoration:underline; text-underline-offset:2px;
    `);
    toggleBtn.textContent = isDefAdvanced() ? "advanced" : "simple";

    // Speaker icon placeholder — replaced after def loads with real URL
    const speakerWrap = hdr.createEl("span");
    setFixedStyles(speakerWrap, "ss-s-flex-shrink__0", "ss-s-display__inline-flex");

    const closeBtn = hdr.createEl("button");
    closeBtn.textContent = "✕";
    setStyleText(closeBtn, `
      background:none; border:none; box-shadow:none; outline:none;
      cursor:pointer; font-size:calc(10px * var(--ss-ui-scale, 1)); color:${this.PX};
      padding:0; line-height:1; opacity:.5; flex-shrink:0; margin-left:2px;
    `);
    closeBtn.addEventListener("click", (e) => { e.stopPropagation(); this.closeSdef(); });


    const simpleEl = this.sdefEl.createEl("div");
    // Force dark body text — sdefEl has a light (PL) background so we always want
    // dark-on-light regardless of the Obsidian theme's cascade.
    setFixedStyles(simpleEl, "ss-s-min-height__8px", "ss-s-color__1a1a2e");
    const advancedEl = this.sdefEl.createEl("div");
    setFixedStyles(advancedEl, "ss-s-display__none");

    const callbacks: DefCallbacks = {
      onVerseRef: (rawRef) => {
        const normalised = rawRef.replace(/^([123]?[A-Za-z]+)\./, "$1 ");
        const parsed = parseScriptureRefs(normalised);
        if (parsed.length) {
          this.pendingStrongsHighlight = strongsNum;
          void this.setRef(parsed[0], this.currentEditor);
        }
      },
      onStrongsNum: (num) => {
        this.searchInput.value = num;
        void this.runSearch();
      },
      getVerseText: (rawRef) => {
        const normalised = rawRef.replace(/^([123]?[A-Za-z]+)\./, "$1 ");
        const parsed = parseScriptureRefs(normalised);
        if (!parsed.length) return null;
        const key = `${parsed[0].book} ${parsed[0].chapter}:${parsed[0].verseStart}`;
        return getKJVText(key) || null;
      },
    };

    const applyMode = () => {
      setStyle(simpleEl, "display", isDefAdvanced() ? "none" : "block");
      setStyle(advancedEl, "display", isDefAdvanced() ? "block" : "none");
      toggleBtn.textContent = isDefAdvanced() ? "advanced" : "simple";
    };
    toggleBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      // Same choice as Settings → Word study → Definitions; remember it.
      this.settings.morphology.uiMode = toggleDefAdvanced() ? "advanced" : "simple";
      void this.onSaveSettings();
      applyMode();
    });

    // ── Grammar, at the reader's depth (Settings → Word study → Grammar depth) ──
    if (morph && this.settings.morphology.enabled) {
      const gramEl = this.sdefEl.createDiv({ cls: "ss-morph-wrap" });
      renderGrammar(gramEl, morph, {
        level: this.settings.morphology.grammarLevel ?? "learner",
        gloss,
        showNotes: this.settings.morphology.showTeachingNotes,
        accent: this.PX,
        tint: this.PM,
        onLevelChange: (level) => { this.settings.morphology.grammarLevel = level; void this.onSaveSettings(); },
        onCodeClick: (code) => {
          // Open the grammar search with this code filled in
          this.morphPanelOpen = true;
          fixStyle(this.morphPanelEl, "ss-s-display__block");
          this.morphAdvancedMode = true;
          const simP = this.morphPanelEl.querySelector<HTMLElement>(".ss-morph-simple");
          const advP = this.morphPanelEl.querySelector<HTMLElement>(".ss-morph-advanced");
          if (simP) fixStyle(simP, "ss-s-display__none");
          if (advP) fixStyle(advP, "ss-s-display__block");
          this.morphPatternInput.value = code;
          this.morphPatternInput.focus();
        },
      });
    }

    const def = await fetchStrongsDefinition(strongsNum);
    if (!def && !morph) {
       lbl.textContent = strongsNum;
       simpleEl.textContent = "Definition unavailable.";
       return;
    }

    if (def) {
      const phonetic = def.phonetic ? ` /${def.phonetic}/` : "";
      lbl.textContent = [def.number, def.original, def.transliteration + phonetic]
        .filter(Boolean).join(" · ");
      speakerWrap.appendChild(makeSpeakerLink(def.number, def.original, def.transliteration));
      speakerWrap.appendChild(makeGlobeLink(def.number));
      buildSimpleDom(simpleEl, def.definition, def.biblical);
      advancedEl.empty();
      buildAdvancedDefinition(advancedEl, def.definition, callbacks);
    } else {
      lbl.textContent = strongsNum;
      simpleEl.textContent = "Definition unavailable — check internet connection.";
    }
    applyMode();
  }

  // ── Backlinks ─────────────────────────────────────────────────────────────

  /**
   * Shows notes from the vault that reference this verse,
   * excluding the currently-active file to avoid self-links.
   * Placed above cross-references so personal notes come first.
   */
  private renderBacklinks(ref: ScriptureRef): void {
    this.backlinkEl.empty();
    fixStyle(this.backlinkEl, "ss-s-display__none");

    // If vault scan hasn't finished yet, we'll be called again via onVaultIndexReady
    if (!isVaultIndexReady()) return;

    const notes = [...new Map(expandRef(ref).flatMap(({chapter, verse}) =>
      getNotesForVerse(`${ref.book} ${chapter}:${verse}`)).map(note => [note.filePath, note] as const)).values()];
    if (!notes.length) return;

    fixStyle(this.backlinkEl, "ss-s-display__block");

    // ── Section header ────────────────────────────────────────────
    const hdr = this.backlinkEl.createEl("div");
    setFixedStyles(hdr, "ss-s-padding__3px-10px", "ss-s-font-size__9px", "ss-s-font-weight__700", "ss-s-letter-spacing__08em", "ss-s-text-transform__uppercase", "ss-s-color__var-text-muted", "ss-s-background__var-background-secondary", "ss-s-border-top__1px-solid-var-backgr-09707f", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__space-between");
    hdr.createEl("span").textContent = "In Your Notes";
    const countBadge = hdr.createEl("span");
    countBadge.textContent = String(notes.length);
    setStyleText(countBadge, `
      font-size:calc(9px * var(--ss-ui-scale, 1)); font-weight:700; color:${this.P};
      background:${this.PL}; border-radius:8px; padding:1px 6px;
      letter-spacing:0; text-transform:none;
    `);

    // ── Note list ─────────────────────────────────────────────────
    const list = this.backlinkEl.createEl("div");
    setFixedStyles(list, "ss-s-display__flex", "ss-s-flex-direction__column");

    for (const note of notes) {
      const color = notePathToColor(note.filePath);
      const basename = note.filePath.split("/").pop()?.replace(/\.md$/, "") ?? note.filePath;
      const dirPath = note.filePath.split("/").slice(0, -1).join("/");

      const row = list.createEl("div");
      setFixedStyles(row, "ss-s-display__flex", "ss-s-align-items__stretch", "ss-s-cursor__pointer", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-transition__background-0-1s");
      row.addEventListener("mouseenter", () => fixStyle(row, "ss-s-background__var-background-modif-e505cc"));
      row.addEventListener("mouseleave", () => clearStyle(row, "background"));
      makeKeyboardClickable(row);
    row.addEventListener("click", (e) => {
        e.stopPropagation();
        void this.app.workspace.openLinkText(note.filePath, "", false);
      });

      // Colored vertical bar
      const bar = row.createEl("div");
      setStyleText(bar, `
        width:3px; flex-shrink:0; align-self:stretch;
        background:${color};
      `);

      // Text
      const text = row.createEl("div");
      setFixedStyles(text, "ss-s-flex__1", "ss-s-padding__7px-12px", "ss-s-min-width__0", "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__2px");

      const nameEl = text.createEl("div");
      nameEl.textContent = basename;
      setFixedStyles(nameEl, "ss-s-font-size__11px", "ss-s-font-weight__700", "ss-s-color__var-text-normal", "ss-s-white-space__nowrap", "ss-s-overflow__hidden", "ss-s-text-overflow__ellipsis");

      if (note.context) {
        const ctxEl = text.createEl("div");
        ctxEl.textContent = note.context;
        setFixedStyles(ctxEl, "ss-s-font-size__10px", "ss-s-color__var-text-muted", "ss-s-line-height__1-4", "ss-s-display__webkit-box", "ss-s-webkit-line-clamp__2", "ss-s-webkit-box-orient__vertical", "ss-s-overflow__hidden");
      }

      if (dirPath) {
        const dirEl = text.createEl("div");
        dirEl.textContent = dirPath;
        setFixedStyles(dirEl, "ss-s-font-size__9px", "ss-s-color__var-text-muted", "ss-s-opacity__0-6", "ss-s-white-space__nowrap", "ss-s-overflow__hidden", "ss-s-text-overflow__ellipsis");
      }

      // Arrow
      const arrow = row.createEl("div");
      arrow.textContent = "›";
      setFixedStyles(arrow, "ss-s-flex-shrink__0", "ss-s-font-size__18px", "ss-s-color__var-text-muted", "ss-s-opacity__0-35", "ss-s-align-self__center", "ss-s-padding-right__12px");
    }
  }

  // ── Cross-references ──────────────────────────────────────────────────────

  private renderCrossRefs(ref: ScriptureRef): void {
    this.xrefEl.empty();

    if (!isCrossRefLoaded()) {
      fixStyle(this.xrefEl, "ss-s-display__none");
      return;
    }

    const all = getCrossRefs(ref);
    if (!all.length) {
      fixStyle(this.xrefEl, "ss-s-display__none");
      return;
    }

    fixStyle(this.xrefEl, "ss-s-display__block");

    // ── Section header ────────────────────────────────────────────
    const hdr = this.xrefEl.createEl("div");
    setFixedStyles(hdr, "ss-s-padding__3px-10px", "ss-s-font-size__9px", "ss-s-font-weight__700", "ss-s-letter-spacing__08em", "ss-s-text-transform__uppercase", "ss-s-color__var-text-muted", "ss-s-background__var-background-secondary", "ss-s-border-top__1px-solid-var-backgr-09707f", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-display__flex", "ss-s-align-items__center", "ss-s-justify-content__space-between");
    hdr.createEl("span").textContent = "Cross-References";

    // "show all (N)" / "show less" toggle
    const toggleLbl = hdr.createEl("span");
    setFixedStyles(toggleLbl, "ss-s-font-size__9px", "ss-s-color__var-text-muted", "ss-s-cursor__pointer", "ss-s-font-weight__400", "ss-s-letter-spacing__0", "ss-s-text-transform__none", "ss-s-opacity__75");

    // ── Card list ─────────────────────────────────────────────────
    const list = this.xrefEl.createEl("div");
    setFixedStyles(list, "ss-s-display__flex", "ss-s-flex-direction__column");

    const showLess = this.settings.crossRefs?.showLessCount ?? 3;
    const expanded = this.settings.crossRefs?.expanded ?? false;

    const renderList = (isExpanded: boolean) => {
      list.empty();
      const toShow = isExpanded ? all : all.slice(0, showLess);
      for (const refStr of toShow) {
        list.appendChild(this.buildCrossRefCard(refStr));
      }
      // Update toggle label
      if (all.length <= showLess) {
        toggleLbl.textContent = "";
      } else if (isExpanded) {
        toggleLbl.textContent = "show less";
      } else {
        toggleLbl.textContent = `show all (${all.length})`;
      }
    };

    // Initial render
    renderList(expanded);

    // Wire toggle
    toggleLbl.addEventListener("click", (e) => { void (async () => {
      e.stopPropagation();
      const nowExpanded = !(this.settings.crossRefs?.expanded ?? false);
      this.settings.crossRefs.expanded = nowExpanded;
      renderList(nowExpanded);
      void this.onSaveSettings();
    })(); });
  }

  /**
   * Build one cross-reference preview card.
   * Shows the address in accent colour, verse text on the next line (truncated
   * to ~2 lines with CSS). Clicking loads the ref into the panel.
   */
  private buildCrossRefCard(refStr: string): HTMLElement {
    const wrap = document.createElement("div");
    setFixedStyles(wrap, "ss-s-position__relative", "ss-s-overflow__hidden");

    // Per-book color for this cross-reference (contrast-safe)
    const _crColor = contrastSafeText(getRefBookColor(refStr));

    // Embed underlay colored to the referenced book — not the current palette
    const underlay = document.createElement("div");
    underlay.setAttribute("data-ss-underlay", "1");
    setStyleText(underlay, `
      position:absolute; inset:0; background:${_crColor};
      display:flex; align-items:center; justify-content:flex-end;
      padding-right:20px; gap:8px;
    `);
    const cSent = document.createElement("span");
    cSent.textContent = "Quote";
    setFixedStyles(cSent, "ss-s-font-size__11px", "ss-s-font-weight__700", "ss-s-color__fff", "ss-s-opacity__0-5", "ss-s-transition__opacity-0-12s");
    underlay.appendChild(cSent);
    const cQuill = document.createElement("span");
    setHtml(cQuill, getIcon("embed-text-white-qwill", 40));
    setFixedStyles(cQuill, "ss-s-line-height__1", "ss-s-opacity__0-5", "ss-s-transform__scale-0-85", "ss-s-transition__opacity-0-12s-transf-476870", "ss-s-display__flex");
    underlay.appendChild(cQuill);
    wrap.appendChild(underlay);

    const card = document.createElement("div");
    setFixedStyles(card, "ss-s-padding__7px-12px", "ss-s-cursor__pointer", "ss-s-border-bottom__1px-solid-var-backgr-09707f", "ss-s-background__var-background-primary", "ss-s-will-change__transform", "ss-s-position__relative");
    card.addEventListener("mouseenter", () => { if (!card.dataset.ssDragging) fixStyle(card, "ss-s-background__var-background-secondary"); });
    card.addEventListener("mouseleave", () => fixStyle(card, "ss-s-background__var-background-primary"));

    // Right-edge swipe affordance — matches the Bible mode drawer hint.
    const swipeHint = document.createElement("span");
    swipeHint.setAttribute("data-ss-swipe-hint", "1");
    setHtml(swipeHint, `<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="${this.PM}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`);
    setFixedStyles(swipeHint, "ss-s-position__absolute", "ss-s-right__10px", "ss-s-top__50", "ss-s-transform__translatey-50", "ss-s-opacity__0-45", "ss-s-pointer-events__none", "ss-s-transition__opacity-0-15s", "ss-s-display__flex", "ss-s-align-items__center");
    card.appendChild(swipeHint);

    // Address line — tap inserts ref into notes
    const addr = document.createElement("div");
    addr.textContent = refStr;
    // _crColor already computed above — reuse it for the address text
    setStyleText(addr, `
      font-size:calc(11px * var(--ss-ui-scale, 1)); font-weight:700; color:${_crColor};
      margin-bottom:2px; line-height:1.3;
      cursor:pointer; display:inline-block; padding:2px 4px;
      border-radius:4px; margin-left:-4px;
      transition:background 0.15s, opacity 0.2s;
    `);
    addr.addEventListener("mouseenter", () => fixStyle(addr, "ss-s-background__var-background-secondary"));
    addr.addEventListener("mouseleave", () => clearStyle(addr, "background"));
    makeKeyboardClickable(addr);
    addr.addEventListener("click", (e) => {
      e.stopPropagation();
      fixStyle(addr, "ss-s-opacity__0-3"); setTimeout(() => fixStyle(addr, "ss-s-opacity__1"), 200);
      const ed = this.getBestEditor();
      if (ed) {
        const cursor = ed.getCursor();
        ed.replaceRange(" " + refStr, cursor);
        ed.setCursor({ line: cursor.line, ch: cursor.ch + refStr.length + 1 });
        new Notice(`Inserted: ${refStr}`);
      } else {
        new Notice("Open a note first");
      }
    });
    card.appendChild(addr);

    // Verse text preview — fetched async, shows "…" until ready
    const preview = document.createElement("div");
    preview.textContent = "…";
    setFixedStyles(preview, "ss-s-font-size__11px", "ss-s-color__var-text-muted", "ss-s-line-height__1-5", "ss-s-display__webkit-box", "ss-s-webkit-line-clamp__2", "ss-s-webkit-box-orient__vertical", "ss-s-overflow__hidden");
    card.appendChild(preview);
    wrap.appendChild(card);

    const parsed = parseScriptureRefs(refStr);
    if (parsed.length) {
      const xRef = parsed[0];

      getScripture(xRef, this.settings).then(verse => {
        preview.textContent = verse.text;
      }).catch(() => {
        preview.textContent = "";
      });

      const onTap = () => { void this.setRef(xRef, this.currentEditor); };

      // Long-press → shunt to Bible mode and navigate there
      // Use touch/mouse separation to avoid double-fire on mobile
      // Long-press → shunt to Bible mode and navigate there
      // ✅ Fixed: tolerates micro-movements & safely lazy-initializes BibleModeView
      let longTimer: ReturnType<typeof setTimeout> | null = null;
      let cardTouchActive = false;
      let cardTouchTimer: ReturnType<typeof setTimeout> | null = null;
      let longPressStartX = 0;
      let longPressStartY = 0;

      const cancelLong = () => { if (longTimer) { clearTimeout(longTimer); longTimer = null; } };
      const fireLong = () => {
        cancelLong();
        const book = BIBLE_BOOKS.find(b => b.name === xRef.book);
        if (book) {
          // ✅ Initialize Bible mode if it hasn't been opened yet
          if (!this.bibleMode) this.enterBibleMode();
          // bibleModeView is guaranteed to exist after enterBibleMode()
          this.bibleModeView!.goTo(book.id, xRef.chapter, `${xRef.book} ${xRef.chapter}:${xRef.verseStart}`);
        }
      };

      card.addEventListener("touchstart", (e) => {
        if (cardTouchTimer) { clearTimeout(cardTouchTimer); cardTouchTimer = null; }
        cardTouchActive = true;
        longPressStartX = e.touches[0].clientX;
        longPressStartY = e.touches[0].clientY;
        longTimer = setTimeout(fireLong, 600);
      }, { passive: true });

      card.addEventListener("touchmove", (e) => {
        // ✅ Only cancel if finger actually moved > 10px (ignores scroll jitter)
        const dx = e.touches[0].clientX - longPressStartX;
        const dy = e.touches[0].clientY - longPressStartY;
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) cancelLong();
      }, { passive: true });

      card.addEventListener("touchend", () => {
        cancelLong();
        if (cardTouchTimer) clearTimeout(cardTouchTimer);
        cardTouchTimer = setTimeout(() => { cardTouchActive = false; }, 500);
      }, { passive: true });

      card.addEventListener("touchcancel", () => {
        cancelLong();
        if (cardTouchTimer) clearTimeout(cardTouchTimer);
        cardTouchTimer = setTimeout(() => { cardTouchActive = false; }, 500);
      }, { passive: true });

      card.addEventListener("mousedown", (e) => {
        longPressStartX = e.clientX;
        longPressStartY = e.clientY;
        if (!cardTouchActive) longTimer = setTimeout(fireLong, 600);
      });
      card.addEventListener("mouseup", () => { if (!cardTouchActive) cancelLong(); });
      card.addEventListener("mousemove", (e) => {
        if (!cardTouchActive && longTimer) {
          // Cancel on desktop mouse drag to prevent stuck timers
          const dx = e.clientX - longPressStartX;
          const dy = e.clientY - longPressStartY;
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) cancelLong();
        }
      });
      card.addEventListener("mouseleave", () => { if (!cardTouchActive) cancelLong(); });

      const onEmbed = () => {
        const style = getGlobalEmbedStyle(this.settings);
        const ed = this.getBestEditor();
        if (!ed) { new Notice("Open a note first"); return; }
        embedAtCursor(ed, xRef, style, this.settings)
          .then(() => this.showEmbedToast(xRef.raw ?? ""))
          .catch(console.error);
      };
      this.wireSwipeEmbed(card, wrap, onTap, onEmbed);
    } else {
      fixStyle(card, "ss-s-cursor__default");
    }

    return wrap;
  }

  // ── Verse text ────────────────────────────────────────────────────────────

  private renderVerseText(container: HTMLElement, text: string): void {
    renderPassage(container, text);
  }

  // ── Swipe helpers ─────────────────────────────────────────────────────────

  /**
   * Swipe-left-to-embed on search result rows and cross-ref cards.
   * Same model as wireDrawerSwipe in bibleMode — row slides left to reveal
   * the purple underlay. Never writes dragEl.style.transition during normal
   * state so background hover transitions are never corrupted.
   *
   * IMPORTANT: uses LOCAL touchActive / touchTimer (not class-level this.touchActive)
   * so that multiple simultaneous card instances don't corrupt each other's state.
   */
  private wireSwipeEmbed(
    dragEl: HTMLElement,
    containerEl: HTMLElement,
    onTap: () => void,
    onEmbed: () => void
  ): void {

    // Keyboard: Tab reaches the row, Enter or Space opens it like a tap.
    makeKeyboardClickable(dragEl, onTap);

    const sentEl = containerEl.querySelector<HTMLElement>("[data-ss-underlay] span:first-child");
    const quillEl = containerEl.querySelector<HTMLElement>("[data-ss-underlay] span:last-child");
    const hintEl = dragEl.querySelector<HTMLElement>("[data-ss-swipe-hint]");

    let startX = 0, startY = 0, dx = 0;
    let dragging = false, axisLocked = false, isHoriz = false;
    // Per-element touch flag — NOT shared on `this` to avoid cross-card corruption
    let touchActive = false;
    let touchTimer: ReturnType<typeof setTimeout> | null = null;

    const W = () => containerEl.offsetWidth || 300;
    const PEEK = 0.25;
    const COMMIT = 0.45;

    const peekAt = (ratio: number) => {
      if (hintEl) setStyle(hintEl, "opacity", ratio > 0.04 ? "0" : "0.45");
      if (!quillEl) return;
      if (ratio <= 0) {
        fixStyle(quillEl, "ss-s-opacity__0-5");
        fixStyle(quillEl, "ss-s-transform__scale-0-85");
        if (sentEl) { fixStyle(sentEl, "ss-s-opacity__0-5"); sentEl.textContent = "Quote"; }
      } else if (ratio >= PEEK) {
        fixStyle(quillEl, "ss-s-opacity__1");
        fixStyle(quillEl, "ss-s-transform__scale-1-1");
        if (sentEl) { fixStyle(sentEl, "ss-s-opacity__1"); sentEl.textContent = "Quote"; }
      } else {
        const t = ratio / PEEK;
        setStyle(quillEl, "opacity", String(0.5 + t * 0.5));
        setStyle(quillEl, "transform", `scale(${0.85 + t * 0.25})`);
        if (sentEl) { setStyle(sentEl, "opacity", String(0.5 + t * 0.5)); sentEl.textContent = "Quote"; }
      }
    };

    const commitFlash = (then: () => void) => {
      if (quillEl) { fixStyle(quillEl, "ss-s-animation__ss-quill-pop-0-3s-ea-42e7c3"); fixStyle(quillEl, "ss-s-opacity__1"); }
      if (sentEl) { fixStyle(sentEl, "ss-s-opacity__1"); sentEl.textContent = "Quoted!"; }
      setTimeout(() => { if (quillEl) clearStyle(quillEl, "animation"); then(); }, 320);
    };

    const springBack = () => {
      dragEl.dataset.ssDragging = "";
      fixStyle(dragEl, "ss-s-transition__transform-0-3s-cubic-63650d");
      clearStyle(dragEl, "transform");
      clearStyle(dragEl, "opacity");
      peekAt(0);
      const cleanup = () => { clearStyle(dragEl, "transition"); delete dragEl.dataset.ssDragging; dragEl.removeEventListener("transitionend", cleanup); };
      dragEl.addEventListener("transitionend", cleanup);
    };

    const flyOff = () => {
      commitFlash(() => {
        onEmbed();
        setTimeout(() => {
          if (dragEl.isConnected) springBack();
        }, 150);
      });
    };

    const onStart = (cx: number, cy: number) => {
      startX = cx; startY = cy; dx = 0;
      dragging = true; axisLocked = false; isHoriz = false;
    };

    const onMove = (cx: number, cy: number) => {
      if (!dragging) return;
      const ddx = cx - startX, ddy = cy - startY;
      if (!axisLocked) {
        if (Math.abs(ddx) < 4 && Math.abs(ddy) < 4) return;
        isHoriz = Math.abs(ddx) > Math.abs(ddy);
        axisLocked = true;
        if (isHoriz) dragEl.dataset.ssDragging = "1";
      }
      if (!isHoriz) return;
      dx = Math.min(0, ddx);
      setStyle(dragEl, "transform", `translateX(${dx}px)`);
      peekAt(Math.abs(dx) / W());
    };

    const onEnd = (isTap: boolean) => {
      if (!dragging) return;
      dragging = false;
      delete dragEl.dataset.ssDragging;

      // ✅ Tap detected (no significant movement in any direction)
      if (isTap || Math.abs(dx) < 6) {
        clearStyle(dragEl, "transform");
        peekAt(0);
        if (isTap) onTap();
        return;
      }

      // ✅ If it moved but wasn't horizontal (i.e., vertical scroll)
      if (!isHoriz) {
        clearStyle(dragEl, "transform");
        peekAt(0);
        return;
      }

      if (Math.abs(dx) / W() >= COMMIT) { flyOff(); } else { springBack(); }
    };

    // ── Touch ────────────────────────────────────────────────────────────────
    dragEl.addEventListener("touchstart", (e) => {
      if (touchTimer) { clearTimeout(touchTimer); touchTimer = null; }
      touchActive = true;
      onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    dragEl.addEventListener("touchmove", (e) => {
      onMove(e.touches[0].clientX, e.touches[0].clientY);
      if (isHoriz && Math.abs(dx) > 4) e.preventDefault();
    }, { passive: false });
    dragEl.addEventListener("touchend", (e) => {
      const tdx = e.changedTouches[0].clientX - startX;
      const tdy = e.changedTouches[0].clientY - startY;
      const wasTap = Math.abs(tdx) < 10 && Math.abs(tdy) < 10;
      // ✅ If this is a tap-navigation, install a short-lived capture-phase blocker
      // on the content pane so the browser's synthetic mousedown/mouseup/click
      // events don't land on freshly-rendered content at the same screen position
      // and accidentally trigger a second navigation.
      if (wasTap) this.blockSyntheticMouse();
      onEnd(wasTap);
      if (touchTimer) clearTimeout(touchTimer);
      touchTimer = setTimeout(() => { touchActive = false; touchTimer = null; }, 500);
    }, { passive: true });
    dragEl.addEventListener("touchcancel", () => {
      dragging = false; delete dragEl.dataset.ssDragging;
      springBack();
      if (touchTimer) clearTimeout(touchTimer);
      touchTimer = setTimeout(() => { touchActive = false; touchTimer = null; }, 500);
    }, { passive: true });

    // Block all synthetic clicks on mobile
    dragEl.addEventListener("click", (e) => {
      if (touchActive) { e.preventDefault(); e.stopPropagation(); }
    }, true);

    // ── Mouse ────────────────────────────────────────────────────────────────
    dragEl.addEventListener("mousedown", (e) => {
      if (touchActive || e.button !== 0) return;
      onStart(e.clientX, e.clientY);
    });
    dragEl.addEventListener("mousemove", (e) => {
      if (touchActive || e.buttons !== 1) return;
      onMove(e.clientX, e.clientY);
    });
    dragEl.addEventListener("mouseup", (e) => {
      if (touchActive || e.button !== 0) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      const wasTap = Math.abs(dx) < 10 && Math.abs(dy) < 10;
      onEnd(wasTap);
    });
    dragEl.addEventListener("mouseleave", () => {
      if (touchActive || !dragging) return;
      onEnd(false);
    });

    // ── Right-click peek ─────────────────────────────────────────────────────
    dragEl.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (touchActive || dragging) return;
      const peekPx = -(W() * 0.36);
      fixStyle(dragEl, "ss-s-transition__transform-0-2s-cubic-362a4a");
      setStyle(dragEl, "transform", `translateX(${peekPx}px)`);
      peekAt(0.36);
      setTimeout(() => { clearStyle(dragEl, "transition"); }, 220);

      const dismiss = (ev: MouseEvent) => {
        document.removeEventListener("mousedown", dismiss, true);
        const inUnderlay = containerEl.querySelector("[data-ss-underlay]")?.contains(ev.target as Node);
        if (inUnderlay) {
          ev.preventDefault(); ev.stopPropagation();
          dragging = true; isHoriz = true; dx = peekPx;
          onEnd(false);
        } else {
          springBack();
        }
      };
      setTimeout(() => document.addEventListener("mousedown", dismiss, true), 30);
    });
  }

  /**
   * Attaches a horizontal swipe gesture on the interlinear word grid
   * to navigate to the previous (right swipe) or next (left swipe) verse.
   */
  private wireGridSwipeNav(el: HTMLElement): void {
    let startX = 0, moved = false;
    el.addEventListener("touchstart", (e) => {
      startX = e.touches[0].clientX; moved = false;
    }, { passive: true });
    el.addEventListener("touchmove", () => { moved = true; }, { passive: true });
    el.addEventListener("touchend", (e) => {
      if (!moved) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) < 50) return;
      // Brief visual nudge
      const dir = dx < 0 ? -1 : 1;
      fixStyle(el, "ss-s-transition__transform-0-12s-ease");
      setStyle(el, "transform", `translateX(${dir * 6}px)`);
      setTimeout(() => {
        fixStyle(el, "ss-s-transition__transform-0-2s-cubic-297cf5");
        clearStyle(el, "transform");
      }, 120);
      // Navigate: swipe left = next verse (+1), swipe right = prev (-1)
      void this.navigateVerse(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  /**
   * Flashes the verse text container with a brief purple highlight,
   * then calls the callback once the flash peaks — so navigation happens
   * while the glow is still visible, giving clear tactile confirmation.
   */
  private flashVerseText(el: HTMLElement, callback: () => void): void {
    el.style.setProperty("--ss-tap-bg", `${this.P}33`); // keyframes in styles.css
    fixStyle(el, "ss-s-animation__none");
    void el.offsetWidth;
    fixStyle(el, "ss-s-animation__ss-research-tap-0-42-554bee");
    // Fire the navigation callback at the peak of the flash (~100ms in)
    setTimeout(() => {
      callback();
      setTimeout(() => { clearStyle(el, "animation"); }, 350);
    }, 100);
  }

  /**
   * Finds the best available markdown editor across all workspace leaves.
   * Falls back through: currentEditor → most recent leaf → any open MarkdownView.
   * Necessary because getActiveViewOfType returns null when the panel has focus.
   */
  private getBestEditor(): import("obsidian").Editor | null {
    // 1. Use the tracked editor from the most recent cursor event
    if (this.currentEditor) return this.currentEditor;
    // 2. Try the most recently active leaf
    const recentView = this.app.workspace.getMostRecentLeaf()?.view;
    if (recentView && "editor" in recentView && (recentView as any).editor) {
      return (recentView as any).editor;
    }
    // 3. Iterate all leaves for any markdown editor
    let found: import("obsidian").Editor | null = null;
    this.app.workspace.iterateAllLeaves((leaf) => {
      if (found) return;
      const view = leaf.view;
      if (view && "editor" in view && (view as any).editor) {
        found = (view as any).editor;
      }
    });
    return found;
  }

  // advanceCursorAfterEmbed removed — embedAtCursor now handles cursor
  // advancement internally to ensure consecutive embeds flow downward.

  /**
   * Installs a short-lived capture-phase mousedown blocker on the content
   * pane. Called immediately before a touch-tap navigation so the browser's
   * synthetic mouse events (fired ~300 ms after touchend) don't land on
   * freshly-rendered cards at the same screen position and trigger a second
   * unintended navigation.
   */
  private blockSyntheticMouse(): void {
    const blocker = (e: MouseEvent) => { e.stopPropagation(); e.preventDefault(); };
    // Target contentWrapEl so only research-pane content is guarded.
    // Falls back to contentEl if wrap isn't visible (e.g. search mode).
    const target = this.contentWrapEl ?? this.contentEl;
    target.addEventListener("mousedown", blocker, { capture: true });
    target.addEventListener("mouseup",   blocker, { capture: true });
    setTimeout(() => {
      target.removeEventListener("mousedown", blocker, true);
      target.removeEventListener("mouseup",   blocker, true);
    }, 600);
  }

  /**
   * Shows a brief "Embedded" toast notification at the bottom of the screen.
   */
  private showEmbedToast(ref: string): void {
    const toast = document.createElement("div");
    toast.textContent = ref ? `Embedded: ${ref}` : "Embedded ✓";
    setStyleText(toast, `
      position:fixed; bottom:72px; left:50%; transform:translateX(-50%);
      background:${this.P}; color:#fff; padding:7px 18px;
      border-radius:20px; font-size:calc(12px * var(--ss-ui-scale, 1)); font-weight:700;
      z-index:99999; pointer-events:none; opacity:1;
      transition:opacity 0.4s ease; white-space:nowrap;
      box-shadow:0 2px 12px rgba(83,74,183,0.35);
    `);
    document.body.appendChild(toast);
    setTimeout(() => { fixStyle(toast, "ss-s-opacity__0"); }, 1600);
    setTimeout(() => { toast.remove(); }, 2100);
  }
}
