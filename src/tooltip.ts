import { fixStyle, setFixedStyles, clearStyle, setStyle, setStyleText, styleOf } from "./styleClasses";
import { setHtml, makeKeyboardClickable, onLongPress } from "./dom";
import { mapToHebrew } from "./versification";
import { renderPassage } from "./textFormatting";
import { App, Editor, setTooltip } from "obsidian";
import type { VerseCard } from "./verseCard";
import { ScriptureRef, refToString, parseScriptureRefs, previewRef } from "./parser";
import { getScripture, sourceLabel } from "./fetcher";
import { fillVersionMenu } from "./versionMenu";
import { embedSingleRef, embedInterlinear, getGlobalEmbedStyle, setGlobalEmbedStyle, setCachedCursorOffset, clearCachedCursorOffset, embedWord } from "./embedEngine";
import { HyperBibleSettings, VERSION_CODES, DEFAULT_SETTINGS } from "./settings";
import { renderGrammar } from "./grammarView";
import { readGrammar, scholarLine, tileLabel } from "./grammar";
import {
  fetchInterlinear, fetchStrongsDefinition, expandMorphCode,
  setActiveInterlinear, clearActiveInterlinear, OT_BOOKS, type InterlinearWord
} from "./interlinear";
import { findParallelWord } from "./wordBridge";
import type { EmbedStyle } from "./settings";
import { buildSimpleDefinition, buildSimpleDom, buildAdvancedDefinition, makeSpeakerLink, makeGlobeLink, isDefAdvanced, toggleDefAdvanced, DefCallbacks, setDefPalette } from "./defHelpers";
import { getKJVText } from "./searchIndex";
import { ensureCrossRefData, getCrossRefs, isCrossRefLoaded } from "./crossRefs";
import {
  BookPalette,
  getBookPalette,
  getRefBookColor,
  getRefBookPalette,
  contrastSafeText,
  contrastSafePalette,
  DEFAULT_PALETTE,
} from "./bookColorUtils";

// ── Colour palette — instance-derived from bookColorUtils ────────────────────
const _DP = DEFAULT_PALETTE; // used only in static buildDOM() before instance palette is set

// Shared button height — every control in the toolbar uses this so they are
// pixel-identical in height. Change this one constant to resize them all.
const BTN_H = "24px";

export class ScriptureTooltip {
  private el: HTMLElement;
  private app: App;
  settings: HyperBibleSettings;
  private currentRef: ScriptureRef | null = null;
  private _lastEditor: Editor | null = null;

  // ── Instance palette (updated per hovered book) ────────────────────────────
  private P:  string = DEFAULT_PALETTE.base;
  private PL: string = DEFAULT_PALETTE.light;
  private PM: string = DEFAULT_PALETTE.mid;
  private PD: string = DEFAULT_PALETTE.dark;
  private PX: string = DEFAULT_PALETTE.textOnLight; // readable accent ON the PL card bg
  private PV: string = DEFAULT_PALETTE.textOnVivid;  // readable text ON the vivid hover fill
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private interlinearState: "off" | "MT" | "LXX" = "off";
  private activeTooltipCard: HTMLElement | null = null;
  /** The interlinear words shown in the hover card's grid, in card order. */
  private gridWords: InterlinearWord[] = [];
  /** A selected word kept while the interlinear is switched off, to reopen in the next language. */
  private carriedSelection: { word: InterlinearWord; index: number; count: number } | null = null;

  /** Full-screen verse card (set by the plugin); used instead of the tooltip in Card Mode */
  card: VerseCard | null = null;
  cardContext: ((ref: ScriptureRef, text: string, editor: Editor | null) => {noteText?: string; contrastText?: string}) | null = null;

  // ── Card trigger keys (Card Mode can require holding Shift / Ctrl) ──
  private mods = { shift: false, ctrl: false };

  private get cardEnabled(): boolean {
    return !!this.card && this.settings.display.cardMode === true;
  }

  private triggerHeld(): boolean {
    const t = this.settings.display.cardTrigger ?? "always";
    return t === "always" || (t === "shift" && this.mods.shift) || (t === "ctrl" && this.mods.ctrl);
  }

  /** True when a hover right now should become a full-screen card */
  private get cardModeOn(): boolean {
    return this.cardEnabled && this.triggerHeld();
  }

  private syncMods = (e: KeyboardEvent | MouseEvent): void => {
    if (this.mods.shift === e.shiftKey && this.mods.ctrl === e.ctrlKey) return;
    this.mods.shift = e.shiftKey;
    this.mods.ctrl  = e.ctrlKey;
    this.onModsChanged();
  };
  private clearMods = (): void => {
    if (!this.mods.shift && !this.mods.ctrl) return;
    this.mods.shift = this.mods.ctrl = false;
    this.onModsChanged();
  };

  /** Pressing/releasing the trigger key while hovering swaps tooltip ⇄ card live */
  private onModsChanged(): void {
    if (!this.cardEnabled || (this.settings.display.cardTrigger ?? "always") === "always") return;
    if (this.triggerHeld()) {
      if (this.currentRef && !this.card!.isVisible()) {
        this.cancelHide();
        fixStyle(this.el, "ss-s-display__none");
        void this.showAsCard(this.currentRef);
      }
    } else if (this.card!.isVisible()) {
      this.card!.hide();
    }
  }

  private get isOT(): boolean {
    if (!this.currentRef) return false;
    return OT_BOOKS.has(this.currentRef.book);
  }
  private saveSettings: () => Promise<void>;

  constructor(app: App, settings: HyperBibleSettings, saveSettings: () => Promise<void>) {
    this.app      = app;
    this.settings = settings;
    this.saveSettings = saveSettings;
    this.el       = this.buildDOM();
    document.body.appendChild(this.el);

    // Keep card alive while mouse is over it
    this.el.addEventListener("mouseenter", () => this.cancelHide());
    this.el.addEventListener("mouseleave", () => this.scheduleHide());

    // Stop clicks inside the card from bubbling to the document dismiss
    // handler in main.ts — use bubble phase (no third arg / false) so that
    // button onclick handlers fire first, THEN we stop propagation.
    this.el.addEventListener("click", (e) => e.stopPropagation());

    // Discreet "switch to full-screen card mode" button
    const cardBtn = this.q<HTMLElement>(".ss-card-btn")!;
    cardBtn.onclick = (e) => { e.stopPropagation(); void this.setCardMode(true, true); };
    cardBtn.addEventListener("mouseenter", () => { fixStyle(cardBtn, "ss-s-opacity__1"); });
    cardBtn.addEventListener("mouseleave", () => { fixStyle(cardBtn, "ss-s-opacity__0-5"); });

    window.addEventListener("keydown", this.syncMods, true);
    window.addEventListener("keyup", this.syncMods, true);
    window.addEventListener("mousemove", this.syncMods, true);
    window.addEventListener("blur", this.clearMods);
  }

  // ── Build DOM ─────────────────────────────────────────────────

  private buildDOM(): HTMLElement {
    const w = document.createElement("div");
    w.className = "ss-tooltip";
    setFixedStyles(w, "ss-s-position__fixed", "ss-s-z-index__9999", "ss-s-display__none", "ss-s-flex-direction__column", "ss-s-width__340px", "ss-s-max-width__calc-100vw-20px", "ss-s-background__var-background-primary", "ss-s-backdrop-filter__blur-18px-saturate-1-6", "ss-s-webkit-backdrop-filter__blur-18px-saturate-1-6", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-border-radius__10px", "ss-s-box-shadow__0-8px-32px-rgba-0-0-0e46f7", "ss-s-font-family__var-font-interface-a-8e53ad", "ss-s-font-size__13px", "ss-s-overflow__hidden");

    setHtml(w, `
      <div class="ss-bar" style="
        display:flex; align-items:center; justify-content:space-between;
        padding:5px 8px; flex-shrink:0;
        background:var(--background-secondary);
        border-bottom:1px solid var(--background-modifier-border);
        gap:6px;
      ">
        <div style="display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;">

          <button class="ss-ver-btn" style="
            box-sizing:border-box;
            height:${BTN_H}; padding:0 7px;
            background:${_DP.base}; color:${_DP.light};
            border:none; border-radius:4px;
            cursor:pointer; font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700;
            display:flex; align-items:center; gap:2px;
            flex-shrink:0; white-space:nowrap;
          "><span class="ss-ver-label">KJV</span><span style="font-size:calc(8px * var(--ss-ui-scale, 1));opacity:.75;margin-left:1px;">▾</span></button>

          <span class="ss-ref-lbl" style="
            font-size:calc(11px * var(--ss-ui-scale, 1)); font-weight:600; color:var(--text-normal);
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
          "></span>
        </div>

        <div style="display:flex;align-items:center;gap:3px;flex-shrink:0;">

          <button class="ss-card-btn" title="Card Mode — show verses as full-screen cards" style="
            box-sizing:border-box;
            width:${BTN_H}; height:${BTN_H};
            padding:0; margin-right:2px;
            background:transparent; color:var(--text-muted);
            border:none; border-radius:4px;
            cursor:pointer; opacity:0.5;
            display:flex; align-items:center; justify-content:center;
            transition:opacity 0.15s;
          "><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"/></svg></button>

          <button class="ss-int-btn" title="Interlinear" style="
            box-sizing:border-box;
            width:${BTN_H}; height:${BTN_H};
            padding:0;
            background:transparent; color:${_DP.base};
            border:1px solid ${_DP.mid}; border-radius:4px;
            cursor:pointer;
            font-size:calc(13px * var(--ss-ui-scale, 1)); font-style:italic; font-weight:700;
            font-family:Georgia,serif;
            line-height:${BTN_H}; text-align:center;
            transition:background 0.1s, color 0.1s, border-color 0.1s;
          ">α</button>

          <button class="ss-emb-btn" style="
            box-sizing:border-box;
            height:${BTN_H}; padding:0 8px;
            background:${_DP.base}; color:${_DP.light};
            border:none; border-radius:4px 0 0 4px;
            cursor:pointer; font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700;
            white-space:nowrap; line-height:${BTN_H};
          ">Embed</button>

          <button class="ss-emb-caret" style="
            box-sizing:border-box;
            width:18px; height:${BTN_H};
            padding:0;
            background:${_DP.base}; color:${_DP.light};
            border:none; border-left:1px solid ${_DP.mid};
            border-radius:0 4px 4px 0;
            cursor:pointer; font-size:calc(9px * var(--ss-ui-scale, 1));
            line-height:${BTN_H}; text-align:center;
          ">▾</button>
        </div>
      </div>

      <div class="ss-ver-dd" style="
        display:none; position:absolute; top:36px; left:8px;
        background:var(--background-primary);
        border:1px solid var(--background-modifier-border);
        border-radius:6px; box-shadow:0 4px 16px rgba(0,0,0,0.13);
        z-index:10002; min-width:110px; overflow:hidden;
      "></div>

      <div class="ss-emb-dd" style="
        display:none; position:absolute; top:36px; right:8px;
        background:var(--background-primary);
        border:1px solid var(--background-modifier-border);
        border-radius:6px; box-shadow:0 4px 16px rgba(0,0,0,0.13);
        z-index:10002; min-width:150px; overflow:hidden;
      ">
        <div class="ss-eopt" data-style="link"    style="padding:7px 12px;cursor:pointer;font-size:calc(12px * var(--ss-ui-scale, 1));">🔗 URL Link</div>
        <div class="ss-eopt" data-style="tooltip" style="padding:7px 12px;cursor:pointer;font-size:calc(12px * var(--ss-ui-scale, 1));">📎 MD Footnote</div>
        <div class="ss-eopt" data-style="quote"   style="padding:7px 12px;cursor:pointer;font-size:calc(12px * var(--ss-ui-scale, 1));">❝ Quote Block</div>
      </div>

      <div class="ss-verse-panel" style="flex:1; overflow-y:auto; min-height:0; display:flex; flex-direction:column;">
        <div class="ss-text" style="
          padding:10px 13px; font-size:calc(13px * var(--ss-ui-scale, 1)); color:var(--text-normal);
          line-height:1.75;
        "></div>
        <div class="ss-xref" style="
          display:none; padding:4px 10px 6px; gap:5px;
          flex-wrap:wrap;
        "></div>
        <div class="ss-foot" style="
          padding:3px 11px 5px;
          font-size:calc(10px * var(--ss-ui-scale, 1)); color:var(--text-muted);
          border-top:1px solid var(--background-modifier-border);
          display:flex; justify-content:space-between; margin-top:auto;
        ">
          <span class="ss-src"></span>
          <span class="ss-offline" style="display:none;color:var(--text-error);">⚠ Offline – KJV</span>
        </div>
      </div>

      <div class="ss-int-panel" style="display:none; flex:1; overflow-y:auto; min-height:0; flex-direction:column;">
        <div class="ss-grid" style="
          padding:7px 7px 4px; display:flex; flex-wrap:wrap; gap:4px;
          align-content:flex-start;
        "></div>
        <div class="ss-sdef" style="
          display:none; margin:2px 7px 7px; border-radius:6px;
          padding:8px 10px; background:${_DP.light}; border:1px solid ${_DP.mid};
        ">
          <div class="ss-sdef-hdr" style="
            display:flex; align-items:center; gap:4px; margin-bottom:6px;
          ">
            <div class="ss-shdr" style="
              flex:1; min-width:0; font-size:calc(10px * var(--ss-ui-scale, 1)); color:${_DP.base}; font-weight:700;
            "></div>
            <span class="ss-speaker-wrap" style="flex-shrink:0; display:inline-flex;"></span>
            <button class="ss-def-toggle" style="
              background:none; border:none; cursor:pointer; outline:none; box-shadow:none;
              font-size:calc(9px * var(--ss-ui-scale, 1)); font-weight:700; color:${_DP.base};
              padding:0; line-height:1; flex-shrink:0;
              text-decoration:underline; text-underline-offset:2px;
            ">simple</button>
          </div>
          <div class="ss-sbdy-simple" style="min-height:8px; color:#1a1a2e;"></div>
          <div class="ss-sbdy-advanced" style="display:none;"></div>
        </div>
      </div>
    `);
    return w;
  }

  // ── Show ──────────────────────────────────────────────────────

  async show(ref: ScriptureRef, x: number, y: number, editor: Editor, hoverOffset?: number | null): Promise<void> {
    const source = ref; // as written in the note; embedding replaces this exact text
    ref = previewRef(ref);
    this.cancelHide();
    this.currentRef  = ref;
    this._lastEditor = editor;
    this.activeTooltipCard = null;
    clearActiveInterlinear();

    if (hoverOffset != null && !isNaN(hoverOffset)) {
      setCachedCursorOffset(hoverOffset);
    } else {
      setCachedCursorOffset(editor.posToOffset(editor.getCursor()));
    }

    // Update palette for the book being hovered
    this.updatePaletteForRef(ref);
    this.applyPaletteToDOM();

    if (this.cardModeOn) {
      fixStyle(this.el, "ss-s-display__none");
      await this.showAsCard(ref);
      return;
    }

    this.resetToVersePanel();
    this.updateIntBtn();
    this.closeDropdowns();
    this.position(x, y);
    fixStyle(this.el, "ss-s-display__flex");

    const refLbl = this.q<HTMLElement>(".ss-ref-lbl")!;
    const textEl = this.q<HTMLElement>(".ss-text")!;
    const srcEl  = this.q<HTMLElement>(".ss-src")!;
    const offEl  = this.q<HTMLElement>(".ss-offline")!;
    const verLbl = this.q<HTMLElement>(".ss-ver-label")!;

    refLbl.textContent  = refToString(ref);
    textEl.textContent  = "Loading…";
    srcEl.textContent   = "";
    fixStyle(offEl, "ss-s-display__none");

    const verse = await getScripture(ref, this.settings);
    if (this.currentRef !== ref) return; // ref changed while fetching

    renderPassage(textEl, verse.formattedText ?? verse.text);
    verLbl.textContent = verse.version;
    srcEl.textContent  = sourceLabel(verse);

    this.wireVersion(ref, editor, verLbl);
    this.wireEmbed(source, editor);
    this.wireInterlinear(ref);
    await ensureCrossRefData();
    if (this.currentRef !== ref) return;
    this.renderCrossRefChips(ref, editor);

    // If interlinear was active from the previous verse, open it immediately
    if (this.interlinearState !== "off") {
      void this.openInterlinear(ref);
    }
  }

  // ── Card Mode ─────────────────────────────────────────────────

  private async showAsCard(ref: ScriptureRef, force = false): Promise<void> {
    const shown = previewRef(ref);
    const verse = await getScripture(shown, this.settings);
    if (this.currentRef !== ref || !this.card) return; // left the verse while fetching
    await this.card.show({
      key: refToString(shown),
      reference: refToString(shown),
      text: verse.text,
      formattedText: verse.formattedText,
      lazyContext: this.cardContext ? () => this.cardContext!(ref, verse.text, this._lastEditor) : undefined,
      version: verse.version,
      book: ref.book,
      testament: OT_BOOKS.has(ref.book) ? "ot" : "nt",
      palette: { base: this.P, light: this.PL, mid: this.PM, dark: this.PD },
    }, force);
  }

  getRecordingEditor(): Editor | null { return this._lastEditor; }

  async showRecordingRef(ref: ScriptureRef, editor: Editor): Promise<void> {
    this.cancelHide();
    this.currentRef = ref;
    this._lastEditor = editor;
    await this.showAsCard(ref, true);
  }

  /**
   * Switch between tooltip and full-screen card display. `preview` (used by the
   * tooltip's own toggle button) flashes the card for the verse that was open,
   * since the mouse is no longer over a link to trigger it.
   */
  async setCardMode(on: boolean, preview = false): Promise<void> {
    const ref = this.currentRef;
    this.settings.display.cardMode = on;
    await this.saveSettings();
    if (on) this.card?.warm(); else this.card?.hide(true);
    if (!preview) return;
    this.hide();
    if (on && ref) {
      this.currentRef = ref;
      await this.showAsCard(ref);
      this.scheduleHide(2600);
    }
  }

  async showStrongs(num: string, x: number, y: number, editor: Editor, morph?: string): Promise<void> {
    this.cancelHide();
    this.currentRef = null;
    this._lastEditor = editor;
    this.activeTooltipCard = null;
    clearActiveInterlinear();
    setCachedCursorOffset(editor.posToOffset(editor.getCursor()));

    const isGreek = /^[Gg]/.test(num);
    const accent = isGreek ? "#5c4dc4" : "#2a7a4a"; // Greek purple vs Hebrew green
    const light  = isGreek ? "#eeedfe" : "#ecf6ef"; 
    const mid    = isGreek ? "#afa9ec" : "#9ecaa7";
    const dark   = isGreek ? "#3c3489" : "#1b5e20";
    this.PX = dark;  // dark fallback for text-on-light in strongs standalone view
    this.PV = "#ffffff";  // these are dark bases, white hover text is fine
    this.P = accent; this.PL = light; this.PM = mid; this.PD = dark;
    setDefPalette(accent, light, mid, dark, dark);
    this.applyPaletteToDOM();

    // Setup UI for definition mode
    this.resetToVersePanel();
    this.q<HTMLElement>(".ss-ref-lbl")!.textContent = num;
    this.q<HTMLElement>(".ss-text")!.textContent = "Finding definition...";
    fixStyle(this.q<HTMLElement>(".ss-int-panel"), "ss-s-display__flex");
    fixStyle(this.q<HTMLElement>(".ss-verse-panel"), "ss-s-display__none");
    fixStyle(this.q<HTMLElement>(".ss-grid"), "ss-s-display__none");
    fixStyle(this.q<HTMLElement>(".ss-int-btn"), "ss-s-display__none");
    this.position(x, y);
    fixStyle(this.el, "ss-s-display__flex");

    const def = await fetchStrongsDefinition(num);
    if (styleOf(this.el, "display") === "none") return;

    const sdefEl = this.q<HTMLElement>(".ss-sdef")!;
    fixStyle(sdefEl, "ss-s-display__block");
    sdefEl.empty(); // clear old definition icons
    
    if (def) {
      const callbacks: DefCallbacks = {
        onStrongsNum: (n) => { void this.showStrongs(n, x, y, editor); },
        onVerseRef: (r) => { 
          const refs = parseScriptureRefs(r);
          if (refs.length) void this.show(refs[0], x, y, editor);
        },
        getVerseText: (r) => getKJVText(r)
      };

      const header = sdefEl.createDiv({ cls: "ss-sdef-hdr" });
      setFixedStyles(header, "ss-s-display__flex", "ss-s-align-items__center", "ss-s-gap__4px", "ss-s-margin-bottom__6px");
      const title = header.createDiv({ cls: "ss-shdr", text: `${def.number} · ${def.transliteration} · ${def.phonetic}` });
      setStyleText(title, `flex:1; min-width:0; font-size:calc(10px * var(--ss-ui-scale, 1)); color:${accent}; font-weight:700;`);
      
      header.appendChild(makeSpeakerLink(def.number, def.original, def.transliteration));
      header.appendChild(makeGlobeLink(def.number));
      
      const toggle = header.createEl("button", { cls: "ss-def-toggle", text: isDefAdvanced() ? "technical" : "simple" });
      setStyleText(toggle, `background:none; border:none; cursor:pointer; outline:none; box-shadow:none; font-size:calc(9px * var(--ss-ui-scale, 1)); font-weight:700; color:${accent}; padding:0; line-height:1; flex-shrink:0; text-decoration:underline; text-underline-offset:2px;`);
      toggle.onclick = () => {
        this.toggleDefMode();
        void this.showStrongs(num, x, y, editor);
      };

      const bodySimple = sdefEl.createDiv({ cls: "ss-sbdy-simple" });
      buildSimpleDom(bodySimple, def.definition, def.biblical); // dark text: the card is pale in every theme
      
      const bodyAdvanced = sdefEl.createDiv({ cls: "ss-sbdy-advanced" });
      setStyle(bodyAdvanced, "display", isDefAdvanced() ? "block" : "none");
      buildAdvancedDefinition(bodyAdvanced, def.definition, callbacks);
      
      setStyle(bodySimple, "display", isDefAdvanced() ? "none" : "block");
      
      // ── Scholar Mode Morphology Breakdown ──────────────────────────────────
      if (morph && this.settings.morphology.enabled) {
        // Grammar at the reader's depth (Settings → Word study → Grammar depth)
        const gramEl = sdefEl.createDiv({ cls: "ss-morph-wrap" });
        renderGrammar(gramEl, morph, {
          level: this.settings.morphology.grammarLevel ?? "learner",
          gloss: undefined,
          showNotes: this.settings.morphology.showTeachingNotes,
          accent: this.PX,
          tint: this.PM,
          onLevelChange: (level) => { this.settings.morphology.grammarLevel = level; void this.saveSettings(); },
        });
      }

      fixStyle(this.q<HTMLElement>(".ss-text"), "ss-s-display__none");
    } else {
      this.q<HTMLElement>(".ss-text")!.textContent = "Could not find a definition for this record.";
    }
  }

  // ── Positioning ───────────────────────────────────────────────

  private position(x: number, y: number): void {
    const W      = 340;
    const margin = 10;
    const vw     = window.innerWidth;
    const vh     = window.innerHeight;

    if (vw < 600) {
      const cardW = Math.min(W, vw - margin * 2);
      setStyle(this.el, "width", `${cardW}px`);
      setStyle(this.el, "left", `${Math.round((vw - cardW) / 2)}px`);
      setStyle(this.el, "top", `${Math.round(vh * 0.18)}px`);
      fixStyle(this.el, "ss-s-bottom__auto");
      setStyle(this.el, "max-height", `${vh - Math.round(vh * 0.18) - margin}px`);
      return;
    }

    setStyle(this.el, "width", `${W}px`);

    let left = x + 14;
    if (left + W > vw - margin) left = x - W - 14;
    left = Math.max(margin, Math.min(left, vw - W - margin));

    let top = y + 22;
    let maxH = vh - top - margin;

    // flip above cursor if near bottom edge
    if (maxH < 320 && y > 340) {
      top = y - 330;
      maxH = 320;
    }
    
    top = Math.max(margin, top);
    maxH = vh - top - margin;

    setStyle(this.el, "left", `${left}px`);
    setStyle(this.el, "top", `${top}px`);
    fixStyle(this.el, "ss-s-bottom__auto");
    setStyle(this.el, "max-height", `${maxH}px`);
  }

  // ── Interlinear ───────────────────────────────────────────────

  private wireInterlinear(ref: ScriptureRef): void {
    const btn = this.q<HTMLElement>(".ss-int-btn")!;
    btn.onclick = (e) => {
      e.stopPropagation();

      // The open word card, so it can follow into the other language (Hebrew <-> Greek).
      const grid = this.q<HTMLElement>(".ss-grid");
      const sdef = this.q<HTMLElement>(".ss-sdef");
      const cards = Array.from(grid?.children ?? []);
      const index = this.activeTooltipCard && sdef && styleOf(sdef, "display") !== "none" ? cards.indexOf(this.activeTooltipCard) : -1;
      let selection = index >= 0 && this.gridWords[index] ? { word: this.gridWords[index], index, count: cards.length } : null;
      selection ??= this.carriedSelection;
      this.carriedSelection = null;

      // Cycle state
      if (this.isOT) {
        if      (this.interlinearState === "off") this.interlinearState = "MT";
        else if (this.interlinearState === "MT")  this.interlinearState = "LXX";
        else                                      this.interlinearState = "off";
      } else {
        if (this.interlinearState === "off") this.interlinearState = "LXX";
        else                                 this.interlinearState = "off";
      }

      if (this.interlinearState === "off") {
        this.carriedSelection = selection; // Old Testament cycles Hebrew -> Greek -> off -> Hebrew
        clearActiveInterlinear();
        this.resetToVersePanel();
        this.updateIntBtn();
        this.syncEmbedBtnLabel();
      } else {
        this.updateIntBtn();
        this.syncEmbedBtnLabel();
        void this.openInterlinear(ref).then(() => {
          if (selection) void this.followSelection(selection.word, selection.index, selection.count);
        });
      }
    };
  }

  /**
   * After switching between Hebrew and Greek, open the card for the same word in the new language
   * (see wordBridge.ts), or leave the definition closed when no word matches.
   */
  private async followSelection(word: InterlinearWord, index: number, count: number): Promise<void> {
    const shown = this.gridWords;
    const match = await findParallelWord(word, index, count, shown);
    if (shown !== this.gridWords) return; // the grid changed again while matching
    const card = match >= 0 ? this.q<HTMLElement>(".ss-grid")?.children[match] as HTMLElement | undefined : undefined;
    this.activeTooltipCard = null; // the old card left with the old grid
    if (!card) return;
    card.scrollIntoView({ block: "nearest", behavior: "smooth" });
    card.click();
  }

  private updateIntBtn(): void {
    const btn = this.q<HTMLElement>(".ss-int-btn");
    if (!btn) return;
    if (this.currentRef && this.interlinearState === "MT") btn.title = `Hebrew address: ${refToString(mapToHebrew(this.currentRef))}`;

    if (this.interlinearState !== "off") {
      btn.textContent = this.interlinearState === "MT" ? "\u05d0" : "\u03b1";
      setStyle(btn, "background", this.P);
      setStyle(btn, "color", this.PL);
      setStyle(btn, "border-color", this.P);
    } else {
      // "off" uses current book
      btn.textContent = this.isOT ? "\u05d0" : "\u03b1";
      fixStyle(btn, "ss-s-background__transparent");
      setStyle(btn, "color", this.P);
      setStyle(btn, "border-color", this.PM);
    }
  }

  private async openInterlinear(ref: ScriptureRef): Promise<void> {
    const versePanel = this.q<HTMLElement>(".ss-verse-panel")!;
    const intPanel   = this.q<HTMLElement>(".ss-int-panel")!;
    const grid       = this.q<HTMLElement>(".ss-grid")!;
    const sdef       = this.q<HTMLElement>(".ss-sdef")!;

    fixStyle(versePanel, "ss-s-display__none");
    fixStyle(intPanel, "ss-s-display__flex");
    fixStyle(sdef, "ss-s-display__none");
    setHtml(grid, `<div style="padding:14px;font-size:calc(12px * var(--ss-ui-scale, 1));color:var(--text-muted);width:100%;text-align:center;">Loading…</div>`);

    const lang  = this.interlinearState === "MT" ? "hebrew" : "greek";
    const version = this.interlinearState === "LXX" ? "LXX" : this.settings.primaryTranslation;
    const words = await fetchInterlinear(ref, lang === "greek" ? "greek" : "hebrew", version);
    if (this.currentRef !== ref || this.interlinearState === "off") return;
    grid.empty();

    if (!words.length) {
      this.gridWords = [];
      clearActiveInterlinear();
      setHtml(grid, `<div style="padding:14px;font-size:calc(12px * var(--ss-ui-scale, 1));color:var(--text-muted);width:100%;text-align:center;">
        No interlinear data for this verse.<br>
        <span style="font-size:calc(10px * var(--ss-ui-scale, 1));opacity:.7;">Requires internet connection.</span>
      </div>`);
      return;
    }

    setActiveInterlinear(refToString(ref), words);

    this.gridWords = words.filter(w => w.original && w.original !== "—");
    this.activeTooltipCard = null;
    for (const word of this.gridWords) grid.appendChild(this.buildTooltipCard(word, sdef));
  }

  // ── Tooltip word card ─────────────────────────────────────────────────────

  private buildTooltipCard(word: any, sdef: HTMLElement): HTMLElement {
    const isHeb = word.language === "hebrew";
    const card  = document.createElement("div");

    setFixedStyles(card, "ss-s-text-align__center", "ss-s-background__var-background-secondary", "ss-s-border-radius__5px", "ss-s-padding__4px-6px", "ss-s-min-width__44px", "ss-s-max-width__84px", "ss-s-border__1px-solid-var-backgr-09707f", "ss-s-cursor__pointer", "ss-s-display__flex", "ss-s-flex-direction__column", "ss-s-gap__1px", "ss-s-transition__border-color-0-15s-b-454588");

    const showTranslit = this.settings.display.cardShowTranslit !== false;

    if (this.settings.display.cardShowEnglish !== false && word.english) {
      const el = document.createElement("div");
      el.className = "ss-tc-eng";
      el.textContent = word.english;
      setFixedStyles(el, "ss-s-font-size__10px", "ss-s-color__var-text-normal", "ss-s-margin-bottom__1px", "ss-s-white-space__nowrap", "ss-s-overflow__hidden", "ss-s-text-overflow__ellipsis", "ss-s-transition__color-0-15s");
      card.appendChild(el);
    }

    const origEl = document.createElement("div");
    origEl.className = "ss-tc-orig";
    origEl.textContent = word.original;
    setStyleText(origEl, `
      font-size:${isHeb ? "14px" : "12px"};
      color:${this.PM}; font-style:${isHeb ? "normal" : "italic"};
      direction:${isHeb ? "rtl" : "ltr"};
      font-family:${isHeb ? "Georgia,serif" : "inherit"};
      margin-bottom:${showTranslit && word.transliteration ? "1px" : "0"};
      transition:color 0.15s;
    `);
    card.appendChild(origEl);

    if (showTranslit && word.transliteration) {
      const el = document.createElement("div");
      el.className = "ss-tc-translit";
      el.textContent = word.transliteration;
      setFixedStyles(el, "ss-s-font-size__8px", "ss-s-color__var-text-muted", "ss-s-font-style__normal", "ss-s-white-space__nowrap", "ss-s-overflow__hidden", "ss-s-text-overflow__ellipsis", "ss-s-opacity__0-8", "ss-s-transition__color-0-15s");
      card.appendChild(el);
    }

    if (word.strongsNum) {
      // Keep dataset.s so click-for-definition always works regardless of visibility
      card.dataset.s = word.strongsNum;
      setTooltip(card, word.strongsNum);

      if (this.settings.display.cardShowStrongs !== false) {
        const snEl = document.createElement("div");
        snEl.className = "ss-tc-snum";
        snEl.textContent = word.strongsNum;
        setStyleText(snEl, `font-size:calc(8px * var(--ss-ui-scale, 1)); color:${this.PM}; font-weight:700;
          opacity:0.75; transition:color 0.15s;`);
        card.appendChild(snEl);
      }
    }
    if (word.morph) {
      card.dataset.morph = word.morph;
      if (this.settings.morphology.enabled) {
        const mEl = document.createElement("div");
        mEl.className = "ss-tc-morph";
        // Beginner depth labels the tile in everyday words ("doing word"); otherwise the code.
        const beginnerLabel = this.settings.morphology.grammarLevel === "beginner" ? tileLabel(word.morph) : null;
        mEl.textContent = beginnerLabel ?? word.morph;
        const reading = readGrammar(word.morph, word.english);
        if (reading) setTooltip(mEl, scholarLine(reading));
        setStyleText(mEl, `font-size:calc(8px * var(--ss-ui-scale, 1)); color:${this.PM}; font-weight:700;
          opacity:0.8; transition:color 0.15s; margin-top:1px;`);
        card.appendChild(mEl);
      }
    }

    // ── Hover ───────────────────────────────────────────────────────────
    card.addEventListener("mouseenter", () => {
      if (this.activeTooltipCard === card) return; // already selected
      setStyle(card, "border-color", this.P);
      setStyle(card, "background", this.P);
      setStyle(card, "box-shadow", `0 2px 8px ${this.P}55`);
      setStyle(card.querySelector<HTMLElement>(".ss-tc-eng"), "color", this.PV);
      setStyle(card.querySelector<HTMLElement>(".ss-tc-orig"), "color", this.PV);  // PV = dark for bright fills, white for dark
      setStyle(card.querySelector<HTMLElement>(".ss-tc-translit"), "color", this.PV === "#ffffff" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)");
      setStyle(card.querySelector<HTMLElement>(".ss-tc-morph"), "color", this.PV === "#ffffff" ? "rgba(255,255,255,0.7)" : "rgba(0,0,0,0.5)");
      setStyle(card.querySelector<HTMLElement>(".ss-tc-snum"), "color", this.PV === "#ffffff" ? "rgba(255,255,255,0.55)" : "rgba(0,0,0,0.4)");
    });
    card.addEventListener("mouseleave", () => {
      if (this.activeTooltipCard === card) return; // keep selected state
      this.resetTooltipCard(card);
    });

    // ── Click ───────────────────────────────────────────────────────────
    makeKeyboardClickable(card);
    // Long-press: put this word and its address into the note at the cursor.
    onLongPress(card, () => {
      const ed = this._lastEditor;
      if (!ed || !this.currentRef) return;
      clearCachedCursorOffset(); // insert at the cursor, not inside the hovered reference
      const source = word.language === "greek" && OT_BOOKS.has(this.currentRef.book) ? "LXX" : undefined;
      void embedWord(ed, word, this.currentRef, source);
    });
    card.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!word.strongsNum) return;


      // Toggle off if same card clicked again
      if (this.activeTooltipCard === card && styleOf(sdef, "display") !== "none") {
        this.activeTooltipCard = null;
        fixStyle(card, "ss-s-animation__none"); void card.offsetWidth;
        fixStyle(card, "ss-s-animation__ss-tc-deselect-0-24s-840bc6");
        this.resetTooltipCard(card);
        fixStyle(sdef, "ss-s-display__none");
        return;
      }

      // Deselect previous
      if (this.activeTooltipCard && this.activeTooltipCard !== card) {
        const prev = this.activeTooltipCard;
        fixStyle(prev, "ss-s-animation__none"); void prev.offsetWidth;
        fixStyle(prev, "ss-s-animation__ss-tc-deselect-0-22s-ffe0dd");
        this.resetTooltipCard(prev);
      }

      this.activeTooltipCard = card;
      fixStyle(card, "ss-s-animation__none"); void card.offsetWidth;
      fixStyle(card, "ss-s-animation__ss-tc-select-0-38s-c-6230d4");
      this.selectTooltipCard(card);
      void this.showStrongsPopup(word.strongsNum, word.morph, word.english);
    });

    return card;
  }

  // ── Card color helpers (mirrors panel resetCardColors / selectCardColors) ──

  private resetTooltipCard(card: HTMLElement): void {
    fixStyle(card, "ss-s-border-color__var-background-modif-790e7b");
    fixStyle(card, "ss-s-background__var-background-secondary");
    fixStyle(card, "ss-s-box-shadow__none");
    fixStyle(card.querySelector<HTMLElement>(".ss-tc-eng"), "ss-s-color__var-text-normal");
    setStyle(card.querySelector<HTMLElement>(".ss-tc-orig"), "color", this.PM);
    fixStyle(card.querySelector<HTMLElement>(".ss-tc-translit"), "ss-s-color__var-text-muted");
    setStyle(card.querySelector<HTMLElement>(".ss-tc-snum"), "color", this.PM);
  }

  private selectTooltipCard(card: HTMLElement): void {
    setStyle(card, "border-color", this.P);
    setStyle(card, "background", this.PL);
    setStyle(card, "box-shadow", `0 2px 10px ${this.P}33`);
    // PL is a light tint — use PX (contrast-safe dark accent) so text is readable
    fixStyle(card.querySelector<HTMLElement>(".ss-tc-eng"), "ss-s-color__1a1a1a");
    setStyle(card.querySelector<HTMLElement>(".ss-tc-orig"), "color", this.PX);
    fixStyle(card.querySelector<HTMLElement>(".ss-tc-translit"), "ss-s-color__666");
    setStyle(card.querySelector<HTMLElement>(".ss-tc-snum"), "color", this.PX);
    setStyle(card.querySelector<HTMLElement>(".ss-tc-morph"), "color", this.PX);  // morph tag
  }

  private async showStrongsPopup(num: string, morphCode?: string, gloss?: string): Promise<void> {
    const sdef        = this.q<HTMLElement>(".ss-sdef")!;
    const shdr        = this.q<HTMLElement>(".ss-shdr")!;
    const speakerWrap = this.q<HTMLElement>(".ss-speaker-wrap")!;
    const simple      = this.q<HTMLElement>(".ss-sbdy-simple")!;
    const advanced    = this.q<HTMLElement>(".ss-sbdy-advanced")!;
    const toggle      = this.q<HTMLElement>(".ss-def-toggle")!;

    fixStyle(sdef, "ss-s-display__block");
    shdr.textContent    = `${num} · loading…`;
    simple.empty();
    advanced.empty();
    if (speakerWrap) speakerWrap.empty();

    const callbacks: DefCallbacks = {
      onVerseRef: (rawRef) => {
        const normalised = rawRef.replace(/^([123]?[A-Za-z]+)\./, "$1 ");
        const parsed = parseScriptureRefs(normalised);
        if (parsed.length) {
            const leaves = this.app.workspace.getLeavesOfType("scripture-scribe-panel");
            if (leaves.length > 0) {
                // Route to the Reading Panel
                const view = leaves[0].view as any;
                view.pendingStrongsHighlight = num;
                view.setRef(parsed[0], this._lastEditor);
                void this.app.workspace.revealLeaf(leaves[0]);
                this.hide();
            } else {
                // Fallback: Show within the tooltip
                const rect = this.el.getBoundingClientRect();
                void this.show(parsed[0], rect.left, rect.top, this._lastEditor!);
            }
        }
      },
      onStrongsNum: (n) => {
          const leaves = this.app.workspace.getLeavesOfType("scripture-scribe-panel");
          if (leaves.length > 0) {
              const view = leaves[0].view as any;
              view.searchInput.value = n;
              view.runSearch();
              void this.app.workspace.revealLeaf(leaves[0]);
              this.hide();
          } else {
              void this.showStrongsPopup(n);
          }
      },
      getVerseText: (rawRef) => {
        const normalised = rawRef.replace(/^([123]?[A-Za-z]+)\./, "$1 ");
        const parsed = parseScriptureRefs(normalised);
        if (!parsed.length) return null;
        const key = `${parsed[0].book} ${parsed[0].chapter}:${parsed[0].verseStart}`;
        return getKJVText(key) || null;
      },
    };

    const def = await fetchStrongsDefinition(num);

    if (def) {
      const phonetic = def.phonetic ? ` /${def.phonetic}/` : "";
      setHtml(shdr, `<span class="ss-snum-link" style="cursor:pointer;text-decoration:underline;text-underline-offset:2px;" title="Search ${def.number}">${def.number}</span> <span style="opacity:0.6;">·</span> <span style="font-size:calc(12px * var(--ss-ui-scale, 1));">${def.original}</span> <span style="opacity:0.6;">·</span> ${def.transliteration + phonetic}`);
      
      if (morphCode && this.settings.morphology.enabled) {
        // Grammar at the reader's depth (Settings → Word study → Grammar depth)
        const gramEl = simple.createDiv({ cls: "ss-morph-wrap" });
        renderGrammar(gramEl, morphCode, {
          level: this.settings.morphology.grammarLevel ?? "learner",
          gloss: gloss,
          showNotes: this.settings.morphology.showTeachingNotes,
          accent: this.PX,
          tint: this.PM,
          onLevelChange: (level) => { this.settings.morphology.grammarLevel = level; void this.saveSettings(); },
        });
      }

      const link = shdr.querySelector(".ss-snum-link") as HTMLElement;
      if (link) {
        link.addEventListener("click", (e) => {
          e.stopPropagation();
          const leaves = this.app.workspace.getLeavesOfType("scripture-scribe-panel");
          if (leaves.length > 0) {
              const view = leaves[0].view as any;
              view.searchInput.value = def.number;
              view.runSearch();
              void this.app.workspace.revealLeaf(leaves[0]);
              this.hide();
          }
        });
      }

      if (speakerWrap) {
        speakerWrap.appendChild(makeSpeakerLink(def.number, def.original, def.transliteration));
        speakerWrap.appendChild(makeGlobeLink(def.number));
      }
      // Append below the grammar box (setting textContent here used to erase it), in the card's
      // own dark text: plain text inherited the theme's light colour, unreadable on the pale card.
      buildSimpleDom(simple.createDiv(), def.definition, def.biblical);
      advanced.empty();
      buildAdvancedDefinition(advanced, def.definition, callbacks);
    } else {
      shdr.textContent   = num;
      fixStyle(simple.createDiv({ text: "Definition unavailable." }), "ss-s-color__1a1a2e");
    }

    this.applyDefMode(simple, advanced, toggle);
    toggle.onclick = (e) => {
      e.stopPropagation();
      this.toggleDefMode();
      this.applyDefMode(simple, advanced, toggle);
    };
  }

  /** Flip simple/technical definitions and remember it: it is the same choice as in settings. */
  private toggleDefMode(): void {
    this.settings.morphology.uiMode = toggleDefAdvanced() ? "advanced" : "simple";
    void this.saveSettings();
  }

  private applyDefMode(
    simple: HTMLElement, advanced: HTMLElement, toggle: HTMLElement
  ): void {
    if (isDefAdvanced()) {
      fixStyle(simple, "ss-s-display__none");
      fixStyle(advanced, "ss-s-display__block");
      toggle.textContent     = "advanced";
    } else {
      fixStyle(simple, "ss-s-display__block");
      fixStyle(advanced, "ss-s-display__none");
      toggle.textContent     = "simple";
    }
  }

  private resetToVersePanel(): void {
    const v = this.q<HTMLElement>(".ss-verse-panel");
    const i = this.q<HTMLElement>(".ss-int-panel");
    if (v) fixStyle(v, "ss-s-display__flex");
    if (i) fixStyle(i, "ss-s-display__none");
  }

  // ── Cross-reference chips ─────────────────────────────────────

  private renderCrossRefChips(ref: ScriptureRef, editor: Editor): void {
    const xrefEl = this.q<HTMLElement>(".ss-xref")!;
    xrefEl.empty();
    fixStyle(xrefEl, "ss-s-display__none");

    if (!isCrossRefLoaded()) return;
    const all = getCrossRefs(ref);
    if (!all.length) return;

    // Show up to 3 chips — compact, no full previews
    const toShow = all.slice(0, 3);
    fixStyle(xrefEl, "ss-s-display__flex");

    for (const refStr of toShow) {
      const chip = document.createElement("span");
      chip.textContent = refStr;
      const chipColor = getRefBookColor(refStr);
      setStyleText(chip, `
        display:inline-block; padding:2px 7px;
        font-size:calc(10px * var(--ss-ui-scale, 1)); font-weight:700; color:${chipColor};
        background:var(--background-secondary); border:1px solid ${chipColor}44;
        border-radius:10px; cursor:pointer; white-space:nowrap;
        transition:background 0.1s, border-color 0.1s;
      `);
      chip.addEventListener("mouseenter", () => {
        setStyle(chip, "background", `${chipColor}11`);
        setStyle(chip, "border-color", chipColor);
      });
      chip.addEventListener("mouseleave", () => {
        fixStyle(chip, "ss-s-background__var-background-secondary");
        setStyle(chip, "border-color", `${chipColor}44`);
      });
      makeKeyboardClickable(chip);
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        const parsed = parseScriptureRefs(refStr);
        if (!parsed.length) return;
        const rect = this.el.getBoundingClientRect();
        void this.show(parsed[0], rect.left, rect.top, editor);
      });
      xrefEl.appendChild(chip);
    }
  }

  // ── Version dropdown ──────────────────────────────────────────

  private wireVersion(ref: ScriptureRef, editor: Editor, verLbl: HTMLElement): void {
    const dd  = this.q<HTMLElement>(".ss-ver-dd")!;
    const btn = this.q<HTMLElement>(".ss-ver-btn")!;
    dd.empty();

    btn.onclick = (e) => {
      e.stopPropagation();
      const open = styleOf(dd, "display") !== "none";
      this.closeDropdowns();
      if (!open) fixStyle(dd, "ss-s-display__block");
    };

    fillVersionMenu(dd, this.settings.primaryTranslation, (id) => { void (async () => {
      fixStyle(dd, "ss-s-display__none");
      this.settings.primaryTranslation = id;
      await this.saveSettings();
      const t = this.q<HTMLElement>(".ss-text")!;
      t.textContent = "Loading…";
      const verse = await getScripture(ref, this.settings);
      if (this.currentRef !== ref) return;
      renderPassage(t, verse.formattedText ?? verse.text);
      verLbl.textContent = verse.version; // what loaded, not what was asked for
      this.q<HTMLElement>(".ss-src")!.textContent = sourceLabel(verse);
    })(); }, () => this.currentRef);
  }

  // ── Embed buttons ─────────────────────────────────────────────

  private wireEmbed(ref: ScriptureRef, editor: Editor): void {
    const btn   = this.q<HTMLElement>(".ss-emb-btn")!;
    const caret = this.q<HTMLElement>(".ss-emb-caret")!;
    const dd    = this.q<HTMLElement>(".ss-emb-dd")!;

    // Context-aware primary action
    btn.onclick = async (e) => {
      e.stopPropagation();
      if (this.interlinearState !== "off") {
        await embedInterlinear(editor, ref, this.settings);
      } else {
        await embedSingleRef(editor, ref, getGlobalEmbedStyle(this.settings), this.settings);
      }
      this.hide();
    };

    // Update button label to reflect context
    this.syncEmbedBtnLabel();

    caret.onclick = (e) => {
      e.stopPropagation();
      const open = styleOf(dd, "display") !== "none";
      this.closeDropdowns();
      if (!open) fixStyle(dd, "ss-s-display__block");
    };

    this.el.querySelectorAll<HTMLElement>(".ss-eopt").forEach(opt => {
      opt.onmouseenter = () => (fixStyle(opt, "ss-s-background__var-background-modif-e505cc"));
      opt.onmouseleave = () => (clearStyle(opt, "background"));
      opt.onclick = async (e) => {
        e.stopPropagation();
        fixStyle(dd, "ss-s-display__none");
        // Dropdown always embeds verse text, regardless of interlinear state
        const style = opt.dataset.style as EmbedStyle;
        setGlobalEmbedStyle(style, this.settings, this.saveSettings);
        await embedSingleRef(editor, ref, style, this.settings);
        this.hide();
      };
    });
  }

  /** Update Embed button label to hint current context */
  private syncEmbedBtnLabel(): void {
    const btn = this.q<HTMLElement>(".ss-emb-btn");
    if (!btn) return;
    btn.textContent = this.interlinearState !== "off" ? "Embed Grid" : "Embed";
  }

  private closeDropdowns(): void {
    this.el.querySelectorAll<HTMLElement>(".ss-ver-dd,.ss-emb-dd")
      .forEach(d => (fixStyle(d, "ss-s-display__none")));
  }

  // ── Helpers ───────────────────────────────────────────────────

  private q<T extends Element>(sel: string): T | null {
    return this.el.querySelector<T>(sel);
  }

  // ── Palette management ────────────────────────────────────────────────────

  private updatePaletteForRef(ref: ScriptureRef): void {
    // Use getRefBookPalette which parses book name → bookId → palette
    // ref.book is e.g. "John" — we build a minimal ref string to feed getRefBookPalette
    const refStr = `${ref.book} ${ref.chapter}:${ref.verseStart}`;
    const raw = getRefBookPalette(refStr, this.settings.display?.useBookColors ?? true);
    const pal = contrastSafePalette(raw);
    this.P  = pal.base;
    this.PL = pal.light;
    this.PM = pal.mid;
    this.PD = pal.dark;
    this.PX = pal.textOnLight;
    this.PV = pal.textOnVivid;
    setDefPalette(this.P, this.PL, this.PM, this.PD, this.PX);
  }

  /** Called externally when useBookColors setting changes */
  refreshPalette(): void {
    if (this.currentRef) this.updatePaletteForRef(this.currentRef);
    this.applyPaletteToDOM();
  }

  /** Push current palette into the persistent DOM elements that use inline styles */
  private applyPaletteToDOM(): void {
    const verBtn  = this.q<HTMLElement>(".ss-ver-btn");
    const embBtn  = this.q<HTMLElement>(".ss-emb-btn");
    const embCaret= this.q<HTMLElement>(".ss-emb-caret");
    const intBtn  = this.q<HTMLElement>(".ss-int-btn");
    const sdef    = this.q<HTMLElement>(".ss-sdef");
    const shdr    = this.q<HTMLElement>(".ss-shdr");
    const defToggle = this.q<HTMLElement>(".ss-def-toggle");

    if (verBtn) {
      setStyle(verBtn, "background", this.P);
      setStyle(verBtn, "color", this.PV);
    }
    if (embBtn) {
      setStyle(embBtn, "background", this.P);
      setStyle(embBtn, "color", this.PV);
    }
    if (embCaret) {
      setStyle(embCaret, "background", this.P);
      setStyle(embCaret, "color", this.PV);
      embCaret.style.borderLeft = `1px solid ${this.PM}`;
    }
    if (intBtn) {
      // Preserve active/inactive state colors
      this.updateIntBtn();
    }
    if (sdef) {
      setStyle(sdef, "background", this.PL);
      setStyle(sdef, "border", `1px solid ${this.PM}`);
    }
    if (shdr) setStyle(shdr, "color", this.PX);
    if (defToggle) setStyle(defToggle, "color", this.PX);
  }

  scheduleHide(ms = this.card?.isVisible() ? 120 : 400): void {
    this.cancelHide();
    this.hideTimer = setTimeout(() => this.hide(), ms);
  }

  cancelHide(): void {
    if (this.hideTimer) { clearTimeout(this.hideTimer); this.hideTimer = null; }
  }

  hide(): void {
    this.currentRef = null;
    fixStyle(this.el, "ss-s-display__none");
    this.card?.hide();
    this.closeDropdowns();
    clearCachedCursorOffset();
  }

  destroy(): void {
    window.removeEventListener("keydown", this.syncMods, true);
    window.removeEventListener("keyup", this.syncMods, true);
    window.removeEventListener("mousemove", this.syncMods, true);
    window.removeEventListener("blur", this.clearMods);
    this.card?.destroy();
    this.el.remove();
  }
}
