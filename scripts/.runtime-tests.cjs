var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// <stdin>
var stdin_exports = {};
__export(stdin_exports, {
  BIBLE_BOOKS_NAMES: () => BIBLE_BOOKS_NAMES,
  DEFAULT_SETTINGS: () => DEFAULT_SETTINGS,
  EXTERNAL_TRANSLATIONS: () => EXTERNAL_TRANSLATIONS,
  NT_BOOKS: () => NT_BOOKS,
  OT_BOOKS: () => OT_BOOKS,
  TFile: () => TFile,
  TRANSLATIONS: () => TRANSLATIONS,
  VERSION_CODES: () => VERSION_CODES,
  VOTD_ENTRIES: () => VOTD_ENTRIES,
  buildVaultIndex: () => buildVaultIndex,
  buildVerseHighlightStyle: () => buildVerseHighlightStyle,
  clearActiveInterlinear: () => clearActiveInterlinear,
  clearDataLoader: () => clearDataLoader,
  clearScriptureCache: () => clearScriptureCache,
  configureDataLoader: () => configureDataLoader,
  continuesAcrossBlank: () => continuesAcrossBlank,
  ensureData: () => ensureData,
  ensureKJVData: () => ensureKJVData,
  ensureVersificationData: () => ensureVersificationData,
  expandMorphCode: () => expandMorphCode,
  expandRef: () => expandRef,
  fetchInterlinear: () => fetchInterlinear,
  fetchStrongsDefinition: () => fetchStrongsDefinition,
  getActiveInterlinear: () => getActiveInterlinear,
  getDetailedMorph: () => getDetailedMorph,
  getFormattedKJV: () => getFormattedKJV,
  getGreekData: () => getGreekData,
  getHebrewData: () => getHebrewData,
  getKJVData: () => getKJVData,
  getLXXData: () => getLXXData,
  getNotePathsForVerse: () => getNotePathsForVerse,
  getNotesForVerse: () => getNotesForVerse,
  getOnlineChapter: () => getOnlineChapter,
  getScripture: () => getScripture,
  getVaultHighlightTextColor: () => getVaultHighlightTextColor,
  getVaultIndex: () => getVaultIndex,
  getVerseOfTheDay: () => getVerseOfTheDay,
  initLazyLoader: () => initLazyLoader,
  isVaultIndexReady: () => isVaultIndexReady,
  isVaultIndexScanning: () => isVaultIndexScanning,
  mapToHebrew: () => mapToHebrew,
  mapToSwete: () => mapToSwete,
  maskMarkdown: () => maskMarkdown,
  notePathToColor: () => notePathToColor,
  onVaultIndexReady: () => onVaultIndexReady,
  parseBlockRun: () => parseBlockRun,
  parseScriptureRefs: () => parseScriptureRefs,
  previewRef: () => previewRef,
  refToString: () => refToString,
  refToUrlParam: () => refToUrlParam,
  removeVaultIndexFile: () => removeVaultIndexFile,
  setActiveInterlinear: () => setActiveInterlinear,
  setGreekData: () => setGreekData,
  setHebrewData: () => setHebrewData,
  setKJVData: () => setKJVData,
  setLSJData: () => setLSJData,
  setLXXData: () => setLXXData,
  setLXXDefsData: () => setLXXDefsData,
  setMorphData: () => setMorphData,
  setStrongsData: () => setStrongsData,
  setSweteData: () => setSweteData,
  setVaultHighlightSettings: () => setVaultHighlightSettings,
  setVersificationData: () => setVersificationData,
  sourceLabel: () => sourceLabel,
  startsWithVerseMarker: () => startsWithVerseMarker,
  stopVaultIndex: () => stopVaultIndex,
  translationInfo: () => translationInfo,
  updateVaultIndexForFile: () => updateVaultIndexForFile,
  verseCount: () => verseCount
});
module.exports = __toCommonJS(stdin_exports);

// src/bibleData.ts
var BIBLE_BOOKS = [
  { id: 1, name: "Genesis", abbrevs: ["Gen", "Ge", "Gn"], chapters: 50 },
  { id: 2, name: "Exodus", abbrevs: ["Ex", "Exo", "Exod"], chapters: 40 },
  { id: 3, name: "Leviticus", abbrevs: ["Lev", "Le", "Lv"], chapters: 27 },
  { id: 4, name: "Numbers", abbrevs: ["Num", "Nu", "Nm", "Nb"], chapters: 36 },
  { id: 5, name: "Deuteronomy", abbrevs: ["Deut", "De", "Dt"], chapters: 34 },
  { id: 6, name: "Joshua", abbrevs: ["Josh", "Jos", "Jsh"], chapters: 24 },
  { id: 7, name: "Judges", abbrevs: ["Judg", "Jdg", "Jg", "Jdgs"], chapters: 21 },
  { id: 8, name: "Ruth", abbrevs: ["Rth", "Ru"], chapters: 4 },
  { id: 9, name: "1 Samuel", abbrevs: ["1Sam", "1Sa", "1S", "1Sm"], chapters: 31 },
  { id: 10, name: "2 Samuel", abbrevs: ["2Sam", "2Sa", "2S", "2Sm"], chapters: 24 },
  { id: 11, name: "1 Kings", abbrevs: ["1Kgs", "1Ki", "1K"], chapters: 22 },
  { id: 12, name: "2 Kings", abbrevs: ["2Kgs", "2Ki", "2K"], chapters: 25 },
  { id: 13, name: "1 Chronicles", abbrevs: ["1Chr", "1Ch", "1Chron"], chapters: 29 },
  { id: 14, name: "2 Chronicles", abbrevs: ["2Chr", "2Ch", "2Chron"], chapters: 36 },
  { id: 15, name: "Ezra", abbrevs: ["Ezra", "Ezr"], chapters: 10 },
  { id: 16, name: "Nehemiah", abbrevs: ["Neh", "Ne"], chapters: 13 },
  { id: 17, name: "Esther", abbrevs: ["Esth", "Est", "Es"], chapters: 10 },
  { id: 18, name: "Job", abbrevs: ["Job", "Jb"], chapters: 42 },
  { id: 19, name: "Psalms", abbrevs: ["Psalm", "Ps", "Psa", "Psm", "Pss"], chapters: 150 },
  { id: 20, name: "Proverbs", abbrevs: ["Prov", "Pro", "Pr", "Prv"], chapters: 31 },
  { id: 21, name: "Ecclesiastes", abbrevs: ["Eccles", "Eccl", "Ecc", "Ec"], chapters: 12 },
  { id: 22, name: "Song of Solomon", abbrevs: ["Song", "So", "SOS", "Sg"], chapters: 8 },
  { id: 23, name: "Isaiah", abbrevs: ["Isa", "Is"], chapters: 66 },
  { id: 24, name: "Jeremiah", abbrevs: ["Jer", "Je", "Jr"], chapters: 52 },
  { id: 25, name: "Lamentations", abbrevs: ["Lam", "La"], chapters: 5 },
  { id: 26, name: "Ezekiel", abbrevs: ["Ezek", "Eze", "Ezk"], chapters: 48 },
  { id: 27, name: "Daniel", abbrevs: ["Dan", "Da", "Dn"], chapters: 12 },
  { id: 28, name: "Hosea", abbrevs: ["Hos", "Ho"], chapters: 14 },
  { id: 29, name: "Joel", abbrevs: ["Joel", "Joe", "Jl"], chapters: 3 },
  { id: 30, name: "Amos", abbrevs: ["Amos", "Am"], chapters: 9 },
  { id: 31, name: "Obadiah", abbrevs: ["Obad", "Ob"], chapters: 1 },
  { id: 32, name: "Jonah", abbrevs: ["Jonah", "Jon", "Jnh"], chapters: 4 },
  { id: 33, name: "Micah", abbrevs: ["Mic", "Mc"], chapters: 7 },
  { id: 34, name: "Nahum", abbrevs: ["Nah", "Na"], chapters: 3 },
  { id: 35, name: "Habakkuk", abbrevs: ["Hab", "Hb"], chapters: 3 },
  { id: 36, name: "Zephaniah", abbrevs: ["Zeph", "Zep", "Zp"], chapters: 3 },
  { id: 37, name: "Haggai", abbrevs: ["Hag", "Hg"], chapters: 2 },
  { id: 38, name: "Zechariah", abbrevs: ["Zech", "Zec", "Zc"], chapters: 14 },
  { id: 39, name: "Malachi", abbrevs: ["Mal", "Ml"], chapters: 4 },
  { id: 40, name: "Matthew", abbrevs: ["Matt", "Mt"], chapters: 28 },
  { id: 41, name: "Mark", abbrevs: ["Mark", "Mk", "Mr"], chapters: 16 },
  { id: 42, name: "Luke", abbrevs: ["Luke", "Lk", "Lu"], chapters: 24 },
  { id: 43, name: "John", abbrevs: ["John", "Jn", "Jhn"], chapters: 21 },
  { id: 44, name: "Acts", abbrevs: ["Acts", "Ac"], chapters: 28 },
  { id: 45, name: "Romans", abbrevs: ["Rom", "Ro", "Rm"], chapters: 16 },
  { id: 46, name: "1 Corinthians", abbrevs: ["1Cor", "1Co", "1C"], chapters: 16 },
  { id: 47, name: "2 Corinthians", abbrevs: ["2Cor", "2Co", "2C"], chapters: 13 },
  { id: 48, name: "Galatians", abbrevs: ["Gal", "Ga"], chapters: 6 },
  { id: 49, name: "Ephesians", abbrevs: ["Eph", "Ep"], chapters: 6 },
  { id: 50, name: "Philippians", abbrevs: ["Phil", "Php", "Pp"], chapters: 4 },
  { id: 51, name: "Colossians", abbrevs: ["Col", "Co"], chapters: 4 },
  { id: 52, name: "1 Thessalonians", abbrevs: ["1Thess", "1Th"], chapters: 5 },
  { id: 53, name: "2 Thessalonians", abbrevs: ["2Thess", "2Th"], chapters: 3 },
  { id: 54, name: "1 Timothy", abbrevs: ["1Tim", "1Ti", "1Tm"], chapters: 6 },
  { id: 55, name: "2 Timothy", abbrevs: ["2Tim", "2Ti", "2Tm"], chapters: 4 },
  { id: 56, name: "Titus", abbrevs: ["Titus", "Tit", "Ti"], chapters: 3 },
  { id: 57, name: "Philemon", abbrevs: ["Philem", "Phm", "Pm"], chapters: 1 },
  { id: 58, name: "Hebrews", abbrevs: ["Heb", "He"], chapters: 13 },
  { id: 59, name: "James", abbrevs: ["Jas", "Jm"], chapters: 5 },
  { id: 60, name: "1 Peter", abbrevs: ["1Pet", "1Pe", "1P"], chapters: 5 },
  { id: 61, name: "2 Peter", abbrevs: ["2Pet", "2Pe", "2P"], chapters: 3 },
  { id: 62, name: "1 John", abbrevs: ["1John", "1Jn", "1Jhn"], chapters: 5 },
  { id: 63, name: "2 John", abbrevs: ["2John", "2Jn", "2Jhn"], chapters: 1 },
  { id: 64, name: "3 John", abbrevs: ["3John", "3Jn", "3Jhn"], chapters: 1 },
  { id: 65, name: "Jude", abbrevs: ["Jude", "Jud"], chapters: 1 },
  { id: 66, name: "Revelation", abbrevs: ["Rev", "Re", "Rv"], chapters: 22 },
  // ── Apocrypha / Deuterocanonical (LXX) ────────────────────────────────────
  { id: 67, name: "Tobit", abbrevs: ["Tob", "Tb"], chapters: 14 },
  { id: 68, name: "Judith", abbrevs: ["Jdt", "Jth"], chapters: 16 },
  { id: 69, name: "1 Maccabees", abbrevs: ["1Mac", "1Ma", "1Macc"], chapters: 16 },
  { id: 70, name: "2 Maccabees", abbrevs: ["2Mac", "2Ma", "2Macc"], chapters: 15 },
  { id: 71, name: "3 Maccabees", abbrevs: ["3Mac", "3Ma", "3Macc"], chapters: 7 },
  { id: 72, name: "4 Maccabees", abbrevs: ["4Mac", "4Ma", "4Macc"], chapters: 18 },
  { id: 73, name: "Wisdom", abbrevs: ["Wis", "Ws"], chapters: 19 },
  { id: 74, name: "Sirach", abbrevs: ["Sir", "Sira", "Ecclus"], chapters: 51 },
  { id: 75, name: "Baruch", abbrevs: ["Bar", "Ba"], chapters: 5 },
  { id: 76, name: "1 Esdras", abbrevs: ["1Esd", "1Es"], chapters: 9 },
  { id: 77, name: "Epistle of Jeremiah", abbrevs: ["EpJer", "Epj"], chapters: 1 },
  { id: 78, name: "Susanna", abbrevs: ["Sus", "Suz"], chapters: 1 },
  { id: 79, name: "Bel and the Dragon", abbrevs: ["Bel", "BelDr"], chapters: 1 },
  { id: 80, name: "1 Enoch", abbrevs: ["1En", "1Enoch"], chapters: 108 },
  { id: 81, name: "Psalms of Solomon", abbrevs: ["PsSol"], chapters: 18 },
  { id: 82, name: "Odes", abbrevs: ["Ode", "Odes"], chapters: 14 },
  { id: 83, name: "Sirach Prologue", abbrevs: ["SirPro", "Sip"], chapters: 1 },
  { id: 84, name: "Tobit (S)", abbrevs: ["TobS", "Tbs"], chapters: 14 },
  { id: 85, name: "Daniel (Th)", abbrevs: ["DanTh", "Dat"], chapters: 12 },
  { id: 86, name: "Susanna (Th)", abbrevs: ["SusTh", "Sut"], chapters: 1 },
  { id: 87, name: "Bel (Th)", abbrevs: ["BelTh", "Bet"], chapters: 1 }
];
var BOOK_LOOKUP = /* @__PURE__ */ new Map();
for (const book of BIBLE_BOOKS) {
  BOOK_LOOKUP.set(book.name.toLowerCase().replace(/\s+/g, ""), book.name);
  BOOK_LOOKUP.set(book.name.toLowerCase(), book.name);
  for (const abbr of book.abbrevs) {
    BOOK_LOOKUP.set(abbr.toLowerCase(), book.name);
  }
  const romanMatch = book.name.match(/^([123])\s+(.+)$/);
  if (romanMatch) {
    const roman = ["", "I", "II", "III"][parseInt(romanMatch[1])];
    if (roman) {
      BOOK_LOOKUP.set(`${roman} ${romanMatch[2]}`.toLowerCase(), book.name);
      BOOK_LOOKUP.set(`${roman}${romanMatch[2]}`.toLowerCase().replace(/\s+/g, ""), book.name);
    }
  }
}
BOOK_LOOKUP.set("revelation of john", "Revelation");
BOOK_LOOKUP.set("revelationofjohn", "Revelation");
BOOK_LOOKUP.set("the revelation of john", "Revelation");
function normalizeBookName(raw) {
  const key = raw.trim().toLowerCase().replace(/\s+/g, "");
  return BOOK_LOOKUP.get(key) ?? null;
}

// src/verseCounts.json
var verseCounts_default = { Genesis: [31, 25, 24, 26, 32, 22, 24, 22, 29, 32, 32, 20, 18, 24, 21, 16, 27, 33, 38, 18, 34, 24, 20, 67, 34, 35, 46, 22, 35, 43, 55, 32, 20, 31, 29, 43, 36, 30, 23, 23, 57, 38, 34, 34, 28, 34, 31, 22, 33, 26], Exodus: [22, 25, 22, 31, 23, 30, 25, 32, 35, 29, 10, 51, 22, 31, 27, 36, 16, 27, 25, 26, 36, 31, 33, 18, 40, 37, 21, 43, 46, 38, 18, 35, 23, 35, 35, 38, 29, 31, 43, 38], Leviticus: [17, 16, 17, 35, 19, 30, 38, 36, 24, 20, 47, 8, 59, 57, 33, 34, 16, 30, 37, 27, 24, 33, 44, 23, 55, 46, 34], Numbers: [54, 34, 51, 49, 31, 27, 89, 26, 23, 36, 35, 16, 33, 45, 41, 50, 13, 32, 22, 29, 35, 41, 30, 25, 18, 65, 23, 31, 40, 16, 54, 42, 56, 29, 34, 13], Deuteronomy: [46, 37, 29, 49, 33, 25, 26, 20, 29, 22, 32, 32, 18, 29, 23, 22, 20, 22, 21, 20, 23, 30, 25, 22, 19, 19, 26, 68, 29, 20, 30, 52, 29, 12], Joshua: [18, 24, 17, 24, 15, 27, 26, 35, 27, 43, 23, 24, 33, 15, 63, 10, 18, 28, 51, 9, 45, 34, 16, 33], Judges: [36, 23, 31, 24, 31, 40, 25, 35, 57, 18, 40, 15, 25, 20, 20, 31, 13, 31, 30, 48, 25], Ruth: [22, 23, 18, 22], "1 Samuel": [28, 36, 21, 22, 12, 21, 17, 22, 27, 27, 15, 25, 23, 52, 35, 23, 58, 30, 24, 42, 15, 23, 29, 22, 44, 25, 12, 25, 11, 31, 13], "2 Samuel": [27, 32, 39, 12, 25, 23, 29, 18, 13, 19, 27, 31, 39, 33, 37, 23, 29, 33, 43, 26, 22, 51, 39, 25], "1 Kings": [53, 46, 28, 34, 18, 38, 51, 66, 28, 29, 43, 33, 34, 31, 34, 34, 24, 46, 21, 43, 29, 53], "2 Kings": [18, 25, 27, 44, 27, 33, 20, 29, 37, 36, 21, 21, 25, 29, 38, 20, 41, 37, 37, 21, 26, 20, 37, 20, 30], "1 Chronicles": [54, 55, 24, 43, 26, 81, 40, 40, 44, 14, 47, 40, 14, 17, 29, 43, 27, 17, 19, 8, 30, 19, 32, 31, 31, 32, 34, 21, 30], "2 Chronicles": [17, 18, 17, 22, 14, 42, 22, 18, 31, 19, 23, 16, 22, 15, 19, 14, 19, 34, 11, 37, 20, 12, 21, 27, 28, 23, 9, 27, 36, 27, 21, 33, 25, 33, 27, 23], Ezra: [11, 70, 13, 24, 17, 22, 28, 36, 15, 44], Nehemiah: [11, 20, 32, 23, 19, 19, 73, 18, 38, 39, 36, 47, 31], Esther: [22, 23, 15, 17, 14, 14, 10, 17, 32, 3], Job: [22, 13, 26, 21, 27, 30, 21, 22, 35, 22, 20, 25, 28, 22, 35, 22, 16, 21, 29, 29, 34, 30, 17, 25, 6, 14, 23, 28, 25, 31, 40, 22, 33, 37, 16, 33, 24, 41, 30, 24, 34, 17], Psalms: [6, 12, 8, 8, 12, 10, 17, 9, 20, 18, 7, 8, 6, 7, 5, 11, 15, 50, 14, 9, 13, 31, 6, 10, 22, 12, 14, 9, 11, 12, 24, 11, 22, 22, 28, 12, 40, 22, 13, 17, 13, 11, 5, 26, 17, 11, 9, 14, 20, 23, 19, 9, 6, 7, 23, 13, 11, 11, 17, 12, 8, 12, 11, 10, 13, 20, 7, 35, 36, 5, 24, 20, 28, 23, 10, 12, 20, 72, 13, 19, 16, 8, 18, 12, 13, 17, 7, 18, 52, 17, 16, 15, 5, 23, 11, 13, 12, 9, 9, 5, 8, 28, 22, 35, 45, 48, 43, 13, 31, 7, 10, 10, 9, 8, 18, 19, 2, 29, 176, 7, 8, 9, 4, 8, 5, 6, 5, 6, 8, 8, 3, 18, 3, 3, 21, 26, 9, 8, 24, 13, 10, 7, 12, 15, 21, 10, 20, 14, 9, 6], Proverbs: [33, 22, 35, 27, 23, 35, 27, 36, 18, 32, 31, 28, 25, 35, 33, 33, 28, 24, 29, 30, 31, 29, 35, 34, 28, 28, 27, 28, 27, 33, 31], Ecclesiastes: [18, 26, 22, 16, 20, 12, 29, 17, 18, 20, 10, 14], "Song of Solomon": [17, 17, 11, 16, 16, 13, 13, 14], Isaiah: [31, 22, 26, 6, 30, 13, 25, 22, 21, 34, 16, 6, 22, 32, 9, 14, 14, 7, 25, 6, 17, 25, 18, 23, 12, 21, 13, 29, 24, 33, 9, 20, 24, 17, 10, 22, 38, 22, 8, 31, 29, 25, 28, 28, 25, 13, 15, 22, 26, 11, 23, 15, 12, 17, 13, 12, 21, 14, 21, 22, 11, 12, 19, 12, 25, 24], Jeremiah: [19, 37, 25, 31, 31, 30, 34, 22, 26, 25, 23, 17, 27, 22, 21, 21, 27, 23, 15, 18, 14, 30, 40, 10, 38, 24, 22, 17, 32, 24, 40, 44, 26, 22, 19, 32, 21, 28, 18, 16, 18, 22, 13, 30, 5, 28, 7, 47, 39, 46, 64, 34], Lamentations: [22, 22, 66, 22, 22], Ezekiel: [28, 10, 27, 17, 17, 14, 27, 18, 11, 22, 25, 28, 23, 23, 8, 63, 24, 32, 14, 49, 32, 31, 49, 27, 17, 21, 36, 26, 21, 26, 18, 32, 33, 31, 15, 38, 28, 23, 29, 49, 26, 20, 27, 31, 25, 24, 23, 35], Daniel: [21, 49, 30, 37, 31, 28, 28, 27, 27, 21, 45, 13], Hosea: [11, 23, 5, 19, 15, 11, 16, 14, 17, 15, 12, 14, 16, 9], Joel: [20, 32, 21], Amos: [15, 16, 15, 13, 27, 14, 17, 14, 15], Obadiah: [21], Jonah: [17, 10, 10, 11], Micah: [16, 13, 12, 13, 15, 16, 20], Nahum: [15, 13, 19], Habakkuk: [17, 20, 19], Zephaniah: [18, 15, 20], Haggai: [15, 23], Zechariah: [21, 13, 10, 14, 11, 15, 14, 23, 17, 12, 17, 14, 9, 21], Malachi: [14, 17, 18, 6], Matthew: [25, 23, 17, 25, 48, 34, 29, 34, 38, 42, 30, 50, 58, 36, 39, 28, 27, 35, 30, 34, 46, 46, 39, 51, 46, 75, 66, 20], Mark: [45, 28, 35, 41, 43, 56, 37, 38, 50, 52, 33, 44, 37, 72, 47, 20], Luke: [80, 52, 38, 44, 39, 49, 50, 56, 62, 42, 54, 59, 35, 35, 32, 31, 37, 43, 48, 47, 38, 71, 56, 53], John: [51, 25, 36, 54, 47, 71, 53, 59, 41, 42, 57, 50, 38, 31, 27, 33, 26, 40, 42, 31, 25], Acts: [26, 47, 26, 37, 42, 15, 60, 40, 43, 48, 30, 25, 52, 28, 41, 40, 34, 28, 41, 38, 40, 30, 35, 27, 27, 32, 44, 31], Romans: [32, 29, 31, 25, 21, 23, 25, 39, 33, 21, 36, 21, 14, 23, 33, 27], "1 Corinthians": [31, 16, 23, 21, 13, 20, 40, 13, 27, 33, 34, 31, 13, 40, 58, 24], "2 Corinthians": [24, 17, 18, 18, 21, 18, 16, 24, 15, 18, 33, 21, 14], Galatians: [24, 21, 29, 31, 26, 18], Ephesians: [23, 22, 21, 32, 33, 24], Philippians: [30, 30, 21, 23], Colossians: [29, 23, 25, 18], "1 Thessalonians": [10, 20, 13, 18, 28], "2 Thessalonians": [12, 17, 18], "1 Timothy": [20, 15, 16, 16, 25, 21], "2 Timothy": [18, 26, 17, 22], Titus: [16, 15, 15], Philemon: [25], Hebrews: [14, 18, 19, 16, 14, 20, 28, 13, 28, 39, 40, 29, 25], James: [27, 26, 18, 17, 20], "1 Peter": [25, 25, 22, 19, 14], "2 Peter": [21, 22, 18], "1 John": [10, 29, 24, 21, 21], "2 John": [13], "3 John": [14], Jude: [25], Revelation: [20, 29, 22, 11, 14, 17, 17, 13, 21, 11, 19, 17, 18, 20, 8, 21, 18, 24, 21, 15, 27, 21], Tobit: [22, 14, 17, 21, 22, 17, 18, 21, 6, 12, 19, 22, 18, 15], Judith: [16, 28, 10, 15, 24, 21, 32, 36, 14, 23, 23, 20, 20, 19, 13, 25], Wisdom: [16, 24, 19, 20, 23, 25, 30, 21, 18, 21, 26, 27, 19, 31, 19, 29, 21, 25, 22], Sirach: [30, 18, 31, 31, 15, 37, 36, 19, 18, 31, 34, 18, 26, 27, 20, 30, 32, 33, 30, 32, 28, 27, 28, 34, 26, 29, 30, 26, 28, 25, 31, 24, 31, 26, 20, 26, 31, 34, 35, 30, 24, 25, 33, 23, 26, 20, 25, 25, 16, 29, 30], Baruch: [22, 35, 37, 37, 9, 73], "Song of Three Youths": [68], Susanna: [64], "Bel and the Dragon": [42], "1 Maccabees": [64, 70, 60, 61, 68, 63, 50, 32, 73, 89, 74, 53, 53, 49, 41, 24], "2 Maccabees": [36, 32, 40, 50, 27, 31, 42, 36, 29, 38, 38, 45, 26, 46, 39], "1 Esdras": [58, 30, 24, 63, 73, 34, 15, 96, 55], "Prayer of Manasseh": [15], "2 Esdras": [40, 48, 36, 52, 56, 59, 70, 63, 47, 59, 46, 51, 58, 48, 63, 78], "Additions to Esther": [0, 0, 0, 0, 0, 0, 0, 0, 0, 13, 12, 6, 18, 19, 16, 24], "3 Maccabees": [29, 33, 30, 21, 51, 41, 23], "4 Maccabees": [35, 24, 21, 26, 38, 35, 25, 28, 32, 21, 27, 20, 27, 20, 32, 25, 24, 24], "1 Enoch": [9, 3, 1, 1, 9, 8, 6, 4, 11, 22, 2, 6, 10, 25, 12, 4, 7, 16, 3, 7, 10, 14, 4, 6, 7, 6, 5, 3, 3, 3, 3, 6, 4, 3, 1, 4, 5, 6, 13, 10, 9, 3, 4, 1, 6, 8, 4, 10, 4, 5, 5, 9, 7, 10, 4, 8, 3, 6, 3, 25, 13, 16, 12, 2, 12, 3, 13, 5, 29, 4, 17, 37, 8, 17, 8, 14, 8, 17, 6, 7, 10, 20, 11, 5, 10, 6, 4, 2, 77, 42, 11, 5, 19, 11, 7, 8, 10, 15, 16, 13, 9, 11, 15, 13, 2, 19, 3, 15] };

// src/parser.ts
var counts = verseCounts_default;
var metadata = new Map(BIBLE_BOOKS.map((b) => [b.name, b]));
var NUMBERED_FAMILIES = new Set(BIBLE_BOOKS.flatMap((b) => {
  const base = b.name.match(/^[1-4] (.+)$/)?.[1];
  return base ? [b.name, base, ...BIBLE_BOOKS.filter((o) => o.name === base).map((o) => o.name)] : [];
}));
var DASH = "[-\u2010\u2011\u2012\u2013\u2014\u2015\u2212\uFE63\uFF0D]";
var address = `(\\d{1,3})(?:[:.](\\d{1,3})(?:[abc]|ff?)?)?(?:[ \\t]*${DASH}[ \\t]*(\\d{1,3})(?:[:.](\\d{1,3}))?(?:[abc]|ff?)?)?(?!\\w|:\\d)`;
var escapeRE = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var names = new Map(BOOK_LOOKUP);
for (const [alias, book] of BOOK_LOOKUP) {
  const m = alias.match(/^([1234])\s*(.+)$/);
  if (!m)
    continue;
  const n = Number(m[1]);
  names.set(`${n} ${m[2]}`, book);
  for (const prefix of [["", "I", "II", "III", "IV"][n], ["", "First", "Second", "Third", "Fourth"][n], `${n}${["", "st", "nd", "rd", "th"][n]}`]) {
    names.set(`${prefix.toLowerCase()} ${m[2]}`, book);
  }
}
var VERSE_ONLY_CODES = /* @__PURE__ */ new Set();
for (const [code, book] of Object.entries({
  deu: "Deuteronomy",
  rut: "Ruth",
  sng: "Song of Solomon",
  jol: "Joel",
  amo: "Amos",
  oba: "Obadiah",
  nam: "Nahum",
  mat: "Matthew",
  mrk: "Mark",
  luk: "Luke",
  joh: "John",
  act: "Acts"
})) {
  if (!names.has(code)) {
    names.set(code, book);
    VERSE_ONLY_CODES.add(code);
  }
}
var bookPattern = [...names.keys()].sort((a, b) => b.length - a.length).map((n) => escapeRE(n).replace(/\s+/g, "[ \\t]+")).join("|");
var primaryRE = new RegExp(`\\b(${bookPattern})\\.?([ \\t]*)${address}`, "gi");
var continuationRE = new RegExp(`^[ \\t]*;[ \\t]*${address}`, "i");
var MARKER = `(?:vv?\\.?|ver\\.?|verses?)[ \\t]*(\\d{1,3})(?:[abc]|ff?)?(?:[ \\t]*${DASH}[ \\t]*(\\d{1,3})(?:[abc]|ff?)?)?(?!\\w)`;
var markerRE = new RegExp(`\\b${MARKER}`, "gi");
var MARKER_LINE = new RegExp(`^[ \\t]*(?:>[ \\t]*)*(?:(?:[-*+]|\\d+[.)])[ \\t]+)?${MARKER}`, "i");
function startsWithVerseMarker(line) {
  return MARKER_LINE.test(line);
}
var LIST_ITEM = "[ \\t]*(?:[-*+]|\\d+[.)])[ \\t]";
var LIST_AFTER_COLON = new RegExp(`^[^\\n]*:[ \\t]*\\r?\\n[ \\t]*\\r?\\n(?:${LIST_ITEM}[^\\n]*\\r?\\n)*${LIST_ITEM}[^\\n]*$`);
function continuesAcrossBlank(above, below) {
  return startsWithVerseMarker(below) || /:[ \t]*$/.test(above) && new RegExp(`^${LIST_ITEM}`).test(below);
}
function markerParagraphs(gap, marker) {
  return (gap + marker).split(/\r?\n[ \t]*\r?\n(?:[ \t]*\r?\n)*/).slice(1).every(startsWithVerseMarker);
}
function maskMarkdown(text) {
  const blank = (s) => s.replace(/[^\r\n]/g, " ");
  let masked = text.replace(/^(?:\uFEFF)?---\r?\n[\s\S]*?\r?\n(?:---|\.\.\.)[^\S\r\n]*(?:\r?\n|$)/, blank);
  masked = masked.replace(/^ {0,3}(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:^ {0,3}\1[^\n]*(?:\n|$)|(?![\s\S]))/gm, blank);
  masked = masked.replace(/(`+)[\s\S]*?\1/g, blank);
  masked = masked.replace(/!?\[\[[\s\S]*?\]\]/g, blank);
  masked = masked.replace(/!?\[(?:\\.|[^\]\\])*\]\((?:\\.|[^()\n]|\([^()\n]*\))*\)/g, blank);
  masked = masked.replace(/!?\[(?:\\.|[^\]\\])*\]\[[^\]\n]*\]|^ {0,3}\[[^\]\n]+\]:[^\n]*|<https?:\/\/[^>]+>/gm, blank);
  return masked;
}
function verseCount(book, chapter) {
  return book === "Psalms" && chapter === 151 ? 7 : counts[book]?.[chapter - 1] ?? 0;
}
function valid(ref, translation) {
  const max = metadata.get(ref.book)?.chapters ?? 0;
  const lxxPsalm = translation === "LXX" && ref.book === "Psalms" && ref.chapter === 151;
  if (ref.chapter < 1 || ref.chapter > max && !lxxPsalm)
    return false;
  const endChapter = ref.chapterEnd ?? ref.chapter;
  if (endChapter < ref.chapter || endChapter > (lxxPsalm ? 151 : max))
    return false;
  if (ref.chapterOnly)
    return true;
  const end = ref.verseEnd ?? ref.verseStart;
  if (ref.verseStart < 1 || end < 1 || endChapter === ref.chapter && end < ref.verseStart)
    return false;
  const startMax = lxxPsalm ? 7 : verseCount(ref.book, ref.chapter);
  const endMax = lxxPsalm ? 7 : verseCount(ref.book, endChapter);
  return (!startMax || ref.verseStart <= startMax) && (!endMax || end <= endMax) && !(ref.additionalVerses ?? []).some((v) => v < 1 || startMax > 0 && v > startMax);
}
function makeRef(book, a, start, end, text) {
  const loneVerse = metadata.get(book)?.chapters === 1 && !a[1];
  return {
    book,
    chapter: loneVerse ? 1 : Number(a[0]),
    verseStart: loneVerse ? Number(a[0]) : Number(a[1] ?? 1),
    chapterOnly: !a[1] && !loneVerse,
    chapterEnd: a[3] || !a[1] && !loneVerse && a[2] ? Number(a[2]) : void 0,
    verseEnd: a[2] && (a[1] || loneVerse) ? Number(a[3] ?? a[2]) : void 0,
    start,
    end,
    raw: text.slice(start, end)
  };
}
function parseScriptureRefs(text, translation = "KJV") {
  const scan = maskMarkdown(text);
  const results = [];
  primaryRE.lastIndex = 0;
  let m;
  while (m = primaryRE.exec(scan)) {
    const book = names.get(m[1].toLowerCase().replace(/\s+/g, " "));
    if (NUMBERED_FAMILIES.has(book) && /(?:^|[^\d:.])\b(?:[1-4]|I{1,3}|IV|First|Second|Third|Fourth|[1-4](?:st|nd|rd|th))[ \t]+$/i.test(scan.slice(Math.max(0, m.index - 14), m.index)))
      continue;
    if (!m[2] && !m[4])
      continue;
    if (!m[4] && VERSE_ONLY_CODES.has(m[1].toLowerCase()))
      continue;
    const ref = makeRef(book, m.slice(3, 7), m.index, primaryRE.lastIndex, text);
    if (!valid(ref, translation))
      continue;
    if (!ref.chapterOnly && !ref.chapterEnd) {
      let cm2;
      while (cm2 = /^[ \t]*,[ \t]*(\d{1,3})(?=[ \t]*(?:[,;\])}.!?]|$|\r?$))/m.exec(scan.slice(ref.end))) {
        const v = Number(cm2[1]);
        if (v < 1 || verseCount(book, ref.chapter) && v > verseCount(book, ref.chapter))
          break;
        (ref.additionalVerses ?? (ref.additionalVerses = [])).push(v);
        ref.end += cm2[0].length;
      }
      ref.raw = text.slice(ref.start, ref.end);
    }
    results.push(ref);
    let cursor = ref.end;
    let cm;
    while (cm = continuationRE.exec(scan.slice(cursor))) {
      const next = makeRef(book, cm.slice(1, 5), cursor + cm[0].search(/\d/), cursor + cm[0].length, text);
      if (!valid(next, translation))
        break;
      results.push(next);
      cursor = next.end;
    }
    primaryRE.lastIndex = cursor;
  }
  const anchors = results.slice();
  let anchor;
  let i = 0;
  markerRE.lastIndex = 0;
  while (m = markerRE.exec(scan)) {
    while (i < anchors.length && anchors[i].end <= m.index)
      anchor = anchors[i++];
    if (!anchor || anchors.some((r) => r.start <= m.index && r.end > m.index))
      continue;
    const gap = scan.slice(anchor.end, m.index);
    const anchorLine = scan.slice(scan.lastIndexOf("\n", anchor.start) + 1, anchor.start);
    if (/(?:^|\n)[ \t]*#{1,6}[ \t]/.test(gap) || /\n/.test(gap) && /^\s*#{1,6}\s/.test(anchorLine))
      continue;
    if (/\n[ \t]*\r?\n/.test(gap) && !LIST_AFTER_COLON.test(gap) && !markerParagraphs(gap, m[0]))
      continue;
    const ref = {
      book: anchor.book,
      chapter: anchor.chapterEnd ?? anchor.chapter,
      verseStart: Number(m[1]),
      verseEnd: m[2] ? Number(m[2]) : void 0,
      raw: m[0],
      start: m.index,
      end: markerRE.lastIndex
    };
    if (valid(ref, translation))
      results.push(ref);
  }
  return results.sort((a, b) => a.start - b.start);
}
function parseBlockRun(blocks, leadIn = "", translation = "KJV") {
  let context = leadIn;
  return blocks.map(({ text, isolated }) => {
    const prefix = isolated || !context ? "" : context + "\n";
    const refs = parseScriptureRefs(prefix + text, translation).filter((r) => r.start >= prefix.length).map((r) => ({ ...r, start: r.start - prefix.length, end: r.end - prefix.length }));
    context = isolated ? "" : prefix + text;
    if (context.length > 6e3)
      context = context.slice(context.indexOf("\n", context.length - 6e3) + 1);
    return refs;
  });
}
function previewRef(ref) {
  return ref.chapterOnly ? { ...ref, chapterOnly: false, chapterEnd: void 0, verseStart: 1, verseEnd: void 0, additionalVerses: void 0 } : ref;
}
function expandRef(ref) {
  const verses = [];
  const endChapter = ref.chapterEnd ?? ref.chapter;
  for (let chapter = ref.chapter; chapter <= endChapter; chapter++) {
    const start = ref.chapterOnly || chapter > ref.chapter ? 1 : ref.verseStart;
    const end = ref.chapterOnly || chapter < endChapter ? verseCount(ref.book, chapter) : ref.verseEnd ?? ref.verseStart;
    for (let verse = start; verse <= end && verses.length < 5e3; verse++)
      verses.push({ chapter, verse });
  }
  for (const verse of ref.additionalVerses ?? [])
    if (!verses.some((v) => v.chapter === ref.chapter && v.verse === verse))
      verses.push({ chapter: ref.chapter, verse });
  return verses;
}
function refToString(ref) {
  let s = `${ref.book} ${ref.chapter}`;
  if (ref.chapterOnly && ref.chapterEnd)
    s += `-${ref.chapterEnd}`;
  if (!ref.chapterOnly && ref.verseStart) {
    s += `:${ref.verseStart}`;
    if (ref.verseEnd)
      s += `-${ref.chapterEnd ? `${ref.chapterEnd}:` : ""}${ref.verseEnd}`;
    if (ref.additionalVerses?.length)
      s += `,${ref.additionalVerses.join(",")}`;
  }
  return s;
}
function refToUrlParam(ref) {
  return encodeURIComponent(refToString(ref)).replace(/%20/g, "+");
}

// scripts/stubs/obsidian.mjs
var normalizePath = (p) => p;
var TFile = class {
};

// src/dataLoader.ts
var directory = "";
var adapter = null;
var generation = 0;
var pending = /* @__PURE__ */ new Map();
function configureDataLoader(dir, vaultAdapter) {
  directory = dir;
  adapter = vaultAdapter;
  generation++;
  pending.clear();
}
function ensureData(file, setter) {
  if (!adapter)
    return Promise.resolve();
  const existing = pending.get(file);
  if (existing)
    return existing;
  const current = generation;
  const task = adapter.read(normalizePath(`${directory}/${file}`)).then((raw) => {
    if (current === generation)
      setter(JSON.parse(raw));
  }).catch((error) => {
    pending.delete(file);
    console.warn(`Hyperbible: could not load ${file}`, error);
  });
  pending.set(file, task);
  return task;
}
function clearDataLoader() {
  adapter = null;
  generation++;
  pending.clear();
}

// src/versification.ts
var rangeMappings = [];
var mappingData = null;
function setVersificationData(data) {
  mappingData = data;
  rangeMappings.length = 0;
  for (const [key, value] of Object.entries(data.eng2grk ?? {})) {
    const a = key.match(/^([A-Za-z0-9]+)\.(\d+):(\d+)-(\d+)$/);
    const b = value.match(/^([A-Za-z0-9]+)\.(\d+):(\d+)-(\d+)$/);
    if (a && b)
      rangeMappings.push({ book: a[1], chapter: +a[2], first: +a[3], last: +a[4], toBook: b[1], toChapter: +b[2], toVerse: +b[3] });
  }
}
function ensureVersificationData() {
  return ensureData("versification-mapping.json", setVersificationData);
}
var BOOK_TO_ABBR = {
  "Genesis": "Gen",
  "Exodus": "Exo",
  "Leviticus": "Lev",
  "Numbers": "Num",
  "Deuteronomy": "Deu",
  "Joshua": "Jos",
  "Judges": "Jdg",
  "Ruth": "Rth",
  "1 Samuel": "1Sa",
  "2 Samuel": "2Sa",
  "1 Kings": "1Ki",
  "2 Kings": "2Ki",
  "1 Chronicles": "1Ch",
  "2 Chronicles": "2Ch",
  "Ezra": "Ezr",
  "Nehemiah": "Neh",
  "Esther": "Est",
  "Job": "Job",
  "Psalms": "Psa",
  "Proverbs": "Pro",
  "Ecclesiastes": "Ecc",
  "Song of Solomon": "Sol",
  "Isaiah": "Isa",
  "Jeremiah": "Jer",
  "Lamentations": "Lam",
  "Ezekiel": "Eze",
  "Daniel": "Dan",
  "Hosea": "Hos",
  "Joel": "Joe",
  "Amos": "Amo",
  "Obadiah": "Oba",
  "Jonah": "Jon",
  "Micah": "Mic",
  "Nahum": "Nah",
  "Habakkuk": "Hab",
  "Zephaniah": "Zep",
  "Haggai": "Hag",
  "Zechariah": "Zec",
  "Malachi": "Mal"
};
var ABBR_TO_BOOK = Object.fromEntries(
  Object.entries(BOOK_TO_ABBR).map(([k, v]) => [v, k])
);
function mapToSwete(ref) {
  const abbr = BOOK_TO_ABBR[ref.book];
  if (!abbr)
    return ref;
  const table = mappingData?.eng2grk;
  if (!table)
    return ref;
  const key = `${abbr}.${ref.chapter}:${ref.verseStart}`;
  const range = rangeMappings.find((r) => r.book === abbr && r.chapter === ref.chapter && r.first <= ref.verseStart && r.last >= ref.verseStart) ?? (ref.book === "Psalms" ? rangeMappings.find((r) => r.book === abbr && r.chapter === ref.chapter && r.first <= 3 && ref.verseStart < r.first) : void 0);
  if (range)
    return {
      ...ref,
      book: ABBR_TO_BOOK[range.toBook] ?? ref.book,
      chapter: range.toChapter,
      verseStart: range.toVerse + ref.verseStart - range.first
    };
  const mapped = table[key];
  const direct = typeof mapped === "string" ? mapped.match(/^([A-Za-z0-9]+)\.(\d+):(\d+)$/) : null;
  if (direct)
    return { ...ref, book: ABBR_TO_BOOK[direct[1]] ?? ref.book, chapter: +direct[2], verseStart: +direct[3] };
  if (ref.book === "Psalms") {
    const c = ref.chapter;
    if (c >= 11 && c <= 113 || c >= 117 && c <= 146)
      return { ...ref, chapter: c - 1 };
  }
  return ref;
}
function mapToHebrew(ref) {
  if (ref.book === "Joel") {
    if (ref.chapter === 2 && ref.verseStart >= 28)
      return { ...ref, chapter: 3, verseStart: ref.verseStart - 27 };
    if (ref.chapter === 3)
      return { ...ref, chapter: 4 };
  }
  if (ref.book === "Malachi" && ref.chapter === 4)
    return { ...ref, chapter: 3, verseStart: ref.verseStart + 18 };
  return ref;
}

// src/settings.ts
var DEFAULT_SETTINGS = {
  primaryTranslation: "KJV",
  offlineFallback: true,
  favoriteTranslations: ["KJV", "LXX", "ESV", "NIV", "NASB", "NKJV"],
  hoverSettings: {
    showVersionToggle: true,
    showEmbedOptions: true,
    triggerDelayMs: 300
  },
  embedding: {
    defaultStyle: "quote",
    autoInsertCitation: true,
    includeVersionBadge: true
  },
  display: {
    tooltipStyle: "auto",
    interlinearDisplay: "auto",
    interlinearLanguage: "both",
    cardShowTranslit: true,
    cardShowEnglish: true,
    cardShowStrongs: true,
    referenceClickBehavior: "both",
    useBookColors: true,
    cardMode: false,
    cardSkin: "",
    cardTrigger: "always",
    cardHideCursor: true,
    reduceMotion: false,
    uiTextScale: 100
  },
  readingPanel: {
    lastSide: "right"
  },
  crossRefs: {
    showLessCount: 3,
    expanded: false
  },
  apiKeys: {
    bibleGateway: ""
  },
  excludedFolders: [],
  vaultScan: {
    useGlobalExclusions: true,
    additionalExclusions: []
  },
  vaultHighlight: {
    opacity: 88,
    textColor: "auto"
  },
  bibleText: {
    fontSize: 15,
    fontFamily: "default"
  },
  verseOfTheDay: {
    enabled: true,
    algorithm: "deterministic",
    showOnStartup: true
  },
  citation: {
    format: "plain",
    includeVersion: true
  },
  morphology: {
    enabled: true,
    uiMode: "simple",
    showTeachingNotes: true,
    grammarLevel: "learner"
  }
};
var VERSION_CODES = {
  KJV: "KJV",
  LXX: "LXX",
  ESV: "ESV",
  NIV: "NIV",
  NASB: "NASB1995",
  NKJV: "NKJV",
  NLT: "NLT",
  CSB: "CSB",
  AMP: "AMP",
  MSG: "MSG",
  NRSV: "NRSV",
  TLV: "TLV",
  WEB: "WEB",
  ASV: "ASV",
  YLT: "YLT",
  DARBY: "DARBY",
  DRA: "DRA"
};
var TRANSLATIONS = [
  { id: "KJV", name: "King James Version" },
  { id: "LXX", name: "Septuagint (Swete, Greek)", note: "Old Testament" },
  { id: "WEB", name: "World English Bible", api: "web" },
  { id: "ASV", name: "American Standard Version", api: "asv" },
  { id: "YLT", name: "Young's Literal Translation", api: "ylt", note: "New Testament" },
  { id: "DARBY", name: "Darby Bible", api: "darby" },
  { id: "DRA", name: "Douay-Rheims", api: "dra" }
];
var EXTERNAL_TRANSLATIONS = ["ESV", "NIV", "NASB", "NKJV", "NLT", "CSB", "NRSV", "AMP", "MSG", "TLV"];
var translationInfo = (id) => TRANSLATIONS.find((t) => t.id === id);

// src/semanticSearch.ts
var verseRefs = null;
function setVerseRefs(refs) {
  if ((!verseRefs || verseRefs.length === 0) && refs.length > 0)
    verseRefs = refs;
}

// src/grammar.ts
var T = (term, kind, short, plain, learn, weight = 0, tile) => ({ term, kind, short, plain, learn, weight, tile });
var PERSON = {
  "1": T(
    "1st person",
    "person",
    "I / we",
    "the speaker (I, we)",
    `Who is doing it: 1st person is the speaker \u2014 "I" or "we". Greek and Hebrew usually build this into the verb's ending, so a single word like \u03C0\u03B9\u03C3\u03C4\u03B5\u03CD\u03C9 already means "I believe".`
  ),
  "2": T(
    "2nd person",
    "person",
    "you",
    "the listener (you)",
    '2nd person is the one being spoken to \u2014 "you". Greek and Hebrew both show whether "you" is one person or many, which English "you" hides.'
  ),
  "3": T(
    "3rd person",
    "person",
    "he / she / it / they",
    "someone else (he, she, it, they)",
    '3rd person is someone or something being talked about \u2014 "he", "she", "it" or "they".'
  )
};
var NUMBER = {
  S: T(
    "Singular",
    "number",
    "one",
    "just one",
    'Singular means one. When English "you" is ambiguous, the Greek or Hebrew singular shows it is spoken to one person.'
  ),
  P: T(
    "Plural",
    "number",
    "more than one",
    "more than one",
    'Plural means more than one. A plural "you" is often addressed to a whole church or nation, not one person.'
  ),
  D: T(
    "Dual",
    "number",
    "a pair",
    "a pair (two)",
    "Hebrew has a special form for pairs \u2014 two hands, two eyes, a pair of things."
  )
};
var GENDER_LEARN = "Grammatical gender is about a word's form, not always about male or female: \u03BB\u03CC\u03B3\u03BF\u03C2 (word) is masculine, \u03C0\u03BD\u03B5\u1FE6\u03BC\u03B1 (spirit) is neuter. Matching genders show which words belong together.";
var GENDER = {
  M: T("Masculine", "gender", "masculine form", "masculine form", GENDER_LEARN),
  F: T("Feminine", "gender", "feminine form", "feminine form", GENDER_LEARN),
  N: T("Neuter", "gender", "neuter form", "neither masculine nor feminine", GENDER_LEARN),
  C: T(
    "Common",
    "gender",
    "either gender",
    "either gender (same form for both)",
    'Common gender: the same form is used whether the subject is male or female, as with Hebrew "I".'
  ),
  B: T(
    "Both",
    "gender",
    "either gender",
    "either gender",
    "This noun can be treated as masculine or feminine."
  )
};
var GR_POS = {
  N: T(
    "Noun",
    "part of speech",
    "names a person, place, thing or idea",
    "a naming word",
    "A noun names something: a person (Peter), a place (Jerusalem), a thing (bread) or an idea (grace). Greek nouns change their endings to show the job they do in the sentence.",
    1,
    "naming word"
  ),
  V: T(
    "Verb",
    "part of speech",
    "an action or state",
    "a doing word",
    "A verb tells what happens or what something is: believe, go, is. One Greek verb packs in a lot: who does it, how the action is viewed, and whether it's a statement, a wish or a command.",
    1,
    "doing word"
  ),
  A: T(
    "Adjective",
    "part of speech",
    "describes a noun",
    "a describing word",
    "An adjective describes a noun: good, holy, eternal. In Greek it matches its noun's case, number and gender, which shows which noun it belongs to.",
    1,
    "describing"
  ),
  T: T(
    "Article",
    "part of speech",
    '"the"',
    'the word "the"',
    `Greek has a word for "the" but none for "a". It changes form to match its noun and can point to something specific or already known. When it's missing, translators often add "a".`,
    2,
    '"the"'
  ),
  P: T(
    "Personal pronoun",
    "part of speech",
    "I, you, he, she, it",
    "a stand-in word (I, you, he)",
    `A pronoun stands in for a noun: I, you, he, they. Greek usually leaves "I" and "you" unsaid because the verb's ending already says it \u2014 so a written-out \u1F10\u03B3\u03CE ("I") often adds emphasis.`,
    2,
    "stand-in"
  ),
  R: T(
    "Relative pronoun",
    "part of speech",
    "who, which, that",
    "a linking word (who, which)",
    'A relative pronoun begins a description of something just mentioned: "the one who believes".',
    1,
    "who/which"
  ),
  C: T(
    "Reciprocal pronoun",
    "part of speech",
    "one another",
    'an "each other" word',
    '"One another": "love one another". It always involves more than one person.',
    2,
    "each other"
  ),
  D: T(
    "Demonstrative pronoun",
    "part of speech",
    "this, that",
    "a pointing word (this, that)",
    'Points to something: "this" (near) or "that" (far). It often marks what the writer wants in focus.',
    1,
    "pointing"
  ),
  K: T(
    "Correlative pronoun",
    "part of speech",
    "such, so great",
    "a matching word (such, so much)",
    'Compares or matches: "such", "so great", "as many as".',
    1,
    "matching"
  ),
  I: T(
    "Interrogative pronoun",
    "part of speech",
    "who? what? which?",
    "a question word (who? what?)",
    'Asks a question: "who?", "what?", "why?".',
    1,
    "question"
  ),
  X: T(
    "Indefinite pronoun",
    "part of speech",
    "someone, anyone",
    'a "someone" word',
    'Someone or something not named: "if anyone\u2026", "a certain man".',
    1,
    "someone"
  ),
  Q: T(
    "Correlative-interrogative pronoun",
    "part of speech",
    "how great? what kind?",
    'a "what sort?" word',
    'Asks or compares quality or amount: "how great?", "what kind of?".',
    1,
    "what sort"
  ),
  F: T(
    "Reflexive pronoun",
    "part of speech",
    "myself, himself",
    'a "self" word',
    'Points back to the subject: "he humbled himself".',
    2,
    "self word"
  ),
  S: T(
    "Possessive pronoun",
    "part of speech",
    "my, your, our",
    'a "whose" word (my, your)',
    'Shows whose something is: "my", "your", "our".',
    1,
    "whose"
  ),
  ADV: T(
    "Adverb",
    "part of speech",
    "how, when, where",
    "a how/when/where word",
    "An adverb tells how, when or where something happens: now, truly, there, quickly.",
    1,
    "how/when"
  ),
  PREP: T(
    "Preposition",
    "part of speech",
    "in, into, from, with",
    "a position word (in, with, from)",
    'A preposition shows how things relate: in, into, through, with. The case of the noun after it can change the meaning: \u03B4\u03B9\u03AC with the genitive means "through", with the accusative "because of".',
    2,
    "position"
  ),
  CONJ: T(
    "Conjunction",
    "part of speech",
    "and, but, for, therefore",
    "a joining word (and, but)",
    'A conjunction joins words or ideas. Small ones carry the argument: \u03B3\u03AC\u03C1 ("for") gives a reason, \u03BF\u1F56\u03BD ("therefore") draws a conclusion, \u03B4\u03AD often marks the next step.',
    2,
    "joining"
  ),
  COND: T(
    "Conditional",
    "part of speech",
    "if",
    'an "if" word',
    `Begins a condition: "if you love me\u2026". Greek has several kinds of "if" sentences, and the verb's mood shows how real or likely the speaker treats the condition.`,
    3,
    '"if"'
  ),
  PRT: T(
    "Particle",
    "part of speech",
    "a small word of tone or emphasis",
    "a small helper word",
    `Particles add tone, emphasis or logic \u2014 "indeed", "then", "surely". They're often hard to translate but shape how a sentence feels.`,
    1,
    "helper"
  ),
  INJ: T(
    "Interjection",
    "part of speech",
    "an exclamation",
    "an exclamation (oh! look!)",
    'An exclamation that grabs attention: \u1F30\u03B4\u03BF\u03CD, "behold!" \u2014 "look at this!"',
    2,
    "exclaim"
  ),
  ARAM: T(
    "Aramaic word",
    "borrowed word",
    "an Aramaic word",
    "a word in Aramaic (the language Jesus spoke)",
    'An Aramaic word kept as it was spoken, like \u1F08\u03B2\u03B2\u03AC ("Father") or \u03C4\u03B1\u03BB\u03B9\u03B8\u03B1 \u03BA\u03BF\u03C5\u03BC ("little girl, arise").',
    3,
    "Aramaic"
  ),
  HEB: T(
    "Hebrew word",
    "borrowed word",
    "a Hebrew word",
    "a word kept in Hebrew",
    'A Hebrew word written in Greek letters, like \u1F00\u03BC\u03AE\u03BD ("amen") or \u1F61\u03C3\u03B1\u03BD\u03BD\u03AC ("hosanna").',
    3,
    "Hebrew"
  )
};
var GR_TAGS = {
  P: T("Personal name", "word type", "a person's name", "a person's name", "This word is a person's name."),
  L: T("Place name", "word type", "a place name", "the name of a place", "This word is the name of a place."),
  T: T(
    "Title",
    "word type",
    "a title",
    "a title (like Lord or Christ)",
    'A title rather than an ordinary noun \u2014 words like "Christ" or "Lord" used as a name of honor.',
    1
  ),
  G: T("People group", "word type", "a nationality or group", "the name of a people", "Names a people group or where someone is from."),
  PG: T("People group", "word type", "people named after a person", "a family or tribe", "Names a people group descended from a person, like the Israelites."),
  LG: T("People group", "word type", "people from a place", "people from a place", "Names people from a place, like a Samaritan or a Galilean."),
  LI: T("Place name", "word type", "a place name (unchanging)", "the name of a place", "A place name that doesn't change its ending."),
  C: T(
    "Comparative",
    "degree",
    "more, -er",
    "more (bigger, better)",
    'The comparing form: "greater", "more". Jesus says John the Baptist is \u03BC\u03B5\u03AF\u03B6\u03C9\u03BD \u2014 "greater".',
    2
  ),
  S: T("Superlative", "degree", "most, -est", "the most (biggest, best)", 'The highest degree: "greatest", "least", "most".', 2),
  N: T(
    "Negative",
    "word type",
    "not, no",
    'a "not" word',
    'Greek has two words for "not": \u03BF\u1F50 for plain facts, \u03BC\u03AE with wishes, commands and possibilities. A question with \u03BF\u1F50 expects "yes"; one with \u03BC\u03AE expects "no". Together, \u03BF\u1F50 \u03BC\u03AE is the strongest denial: "never, ever".',
    4
  ),
  I: T("Question", "word type", "asks a question", "a question word", 'This word asks a question: "why?", "where?", "is it\u2026?"', 1),
  ARAM: T("Aramaic word", "borrowed word", "an Aramaic word", "a word in Aramaic", "Kept in Aramaic, the everyday language of Jesus' time.", 2),
  HEB: T("Hebrew word", "borrowed word", "a Hebrew word", "a word kept in Hebrew", 'A Hebrew word written in Greek letters, like "amen" or "hallelujah".', 2)
};
var GR_INDECL = {
  PRI: T(
    "Indeclinable name",
    "word type",
    "a name that never changes form",
    "a name (its ending never changes)",
    "Many Hebrew names, like \u1F08\u03B2\u03C1\u03B1\u03AC\u03BC or \u0394\u03B1\u03C5\u03AF\u03B4, were brought into Greek without Greek endings, so their form never changes \u2014 the surrounding words show their role."
  ),
  NUI: T("Indeclinable number", "word type", "a number that never changes form", "a number (it never changes form)", "A number word whose form stays the same in every use."),
  OI: T("Indeclinable", "word type", "never changes form", "a word whose ending never changes", "A word whose form stays the same in every use."),
  LI: T("Indeclinable place name", "word type", "a place name that never changes form", "the name of a place", "A place name whose form stays the same.")
};
var GR_TENSE = {
  P: T(
    "Present",
    "tense",
    "ongoing action",
    "happening, and keeps happening",
    `Shows the action as ongoing or repeated \u2014 a moving picture. "Whoever believes" (present) describes someone who keeps on believing. In statements it's usually present time.`,
    2
  ),
  I: T(
    "Imperfect",
    "tense",
    "ongoing action in the past",
    "was happening, again and again",
    'Ongoing action in the past \u2014 "they were following him" \u2014 or something done again and again: "he used to teach in the temple".',
    4
  ),
  F: T("Future", "tense", "action to come", "will happen", 'Action still to come: "he will save his people".', 3),
  A: T(
    "Aorist",
    "tense",
    "action seen as a whole",
    "it happened (the whole event at once)",
    `Greek's plain way to report an event: the action seen as one whole, like a snapshot, without saying whether it lasted. In statements it's usually past ("God so loved"). An aorist command means "do this" \u2014 start, and do it.`,
    4
  ),
  R: T(
    "Perfect",
    "tense",
    "completed, with lasting results",
    "done \u2014 and it still stands",
    'A finished action whose results remain. \u03B3\u03AD\u03B3\u03C1\u03B1\u03C0\u03C4\u03B1\u03B9, "it is written", means it was written and still stands written. "It is finished" (\u03C4\u03B5\u03C4\u03AD\u03BB\u03B5\u03C3\u03C4\u03B1\u03B9) is a perfect: done, and done for good.',
    6
  ),
  L: T(
    "Pluperfect",
    "tense",
    "had been done, results then in place",
    "had already been done",
    'An action already complete at some point in the past, with its results in place then: "he had come".',
    5
  )
};
var GR_SECOND = T(
  "Second form",
  "form",
  "an older-style form, same meaning",
  "an older way of spelling this form",
  'Some verbs build this tense on an older stem ("second aorist" or "second perfect"). It looks different but means the same as the regular form.'
);
var GR_VOICE = {
  A: T("Active", "voice", "the subject does it", "someone does it", 'The subject does the action: "Jesus wept".', 1),
  M: T(
    "Middle",
    "voice",
    "the subject acts for or on itself",
    "does it for themselves",
    `A voice English doesn't have: the subject is involved in its own action \u2014 "he washed himself", "she chose for herself", "they ask for themselves".`,
    4
  ),
  P: T(
    "Passive",
    "voice",
    "the subject receives the action",
    "it was done to them",
    `The subject receives the action: "he was raised". When the doer isn't named, the Bible often leaves God as the one acting \u2014 sometimes called the "divine passive".`,
    4
  ),
  E: T(
    "Middle or passive",
    "voice",
    "middle and passive look alike here",
    "done for themselves, or done to them",
    "In some tenses the middle and passive look the same; the context decides whether the subject acts for itself or receives the action.",
    3
  ),
  D: T(
    "Middle deponent",
    "voice",
    "middle in form, active in meaning",
    "someone does it (the form just looks different)",
    'Some verbs only have middle forms but mean an ordinary action \u2014 \u1F14\u03C1\u03C7\u03BF\u03BC\u03B1\u03B9, "I come". Read it like an active verb.',
    2
  ),
  O: T(
    "Passive deponent",
    "voice",
    "passive in form, active in meaning",
    "someone does it (the form just looks different)",
    'Some verbs use passive forms with an ordinary active meaning \u2014 \u1F00\u03C0\u03B5\u03BA\u03C1\u03AF\u03B8\u03B7, "he answered". Read it like an active verb.',
    2
  ),
  N: T(
    "Middle or passive deponent",
    "voice",
    "middle/passive in form, active in meaning",
    "someone does it (the form just looks different)",
    "This verb's forms look middle or passive, but its meaning is an ordinary action. Read it like an active verb.",
    2
  ),
  Q: T("Impersonal active", "voice", '"it" does it', '"it" does it (it rains)', 'An impersonal verb: "it is necessary", "it rains".', 1),
  X: T("No voice", "voice", "no voice shown", "no voice shown", "This form doesn't mark voice.", 0)
};
var GR_MOOD = {
  I: T(
    "Indicative",
    "mood",
    "a statement of fact",
    "says it is so",
    'Presents something as real \u2014 a statement or a question about fact: "God is love".',
    1
  ),
  S: T(
    "Subjunctive",
    "mood",
    "possible, intended or wished",
    "might, could, so that, let us",
    'Something possible, intended or urged: "so that he might save", "let us go". With \u03BF\u1F50 \u03BC\u03AE it becomes the strongest Greek denial: "will never, ever".',
    5
  ),
  O: T("Optative", "mood", "a wish", "may it be", `A wish or a remote possibility. \u03BC\u1F74 \u03B3\u03AD\u03BD\u03BF\u03B9\u03C4\u03BF, "may it never be!", is Paul's famous one.`, 6),
  M: T(
    "Imperative",
    "mood",
    "a command",
    "do it! (a command)",
    'A command or request. A present command often means "keep doing it" (or "stop doing it" with \u03BC\u03AE); an aorist command means "do it" \u2014 this, now, as a whole.',
    6
  ),
  N: T("Infinitive", "mood", 'the "to \u2026" form', "to do", 'The verb used like a noun: "to live is Christ". It often shows purpose or result.', 4),
  P: T(
    "Participle",
    "mood",
    'an "-ing" word that describes',
    "doing (describes someone or something)",
    'A verb used like an adjective: "the believing one" \u2014 "whoever believes". It has case, number and gender like a noun, which shows who it describes.',
    5
  ),
  R: T(
    "Imperatival participle",
    "mood",
    "a participle used as a command",
    'an "-ing" word used as a command',
    'A participle that works like a command: "abhorring what is evil" in Romans 12.',
    5
  )
};
var GR_CASE = {
  N: T(
    "Nominative",
    "case",
    "the subject",
    "the one doing it (who? what?)",
    'Marks the subject \u2014 who or what does the action: "God so loved". Also used for names and titles.',
    1
  ),
  G: T(
    "Genitive",
    "case",
    "of, from",
    '"of" \u2014 belongs to or comes from',
    `Usually "of": it shows belonging, source or description. "The love of God" can mean God's love for us or our love for God \u2014 the genitive leaves room for both, and context decides.`,
    3
  ),
  D: T(
    "Dative",
    "case",
    "to, for, by, with",
    "to or for someone; by means of",
    'The receiver, the means or the place: "to him", "by grace", "in the Spirit".',
    2
  ),
  A: T(
    "Accusative",
    "case",
    "the direct object",
    "the one it is done to",
    'Marks what receives the action: "God so loved the world". After some prepositions it shows motion toward.',
    1
  ),
  V: T("Vocative", "case", "direct address", "calling someone (O Lord!)", 'Used to call or address someone directly: "Father!", "O Lord".', 2)
};
var HB_STEM = {
  q: T(
    "Qal",
    "stem",
    "simple action",
    "the plain, basic meaning",
    `The basic form of a Hebrew verb: "he wrote", "he broke". Most Hebrew verbs appear in the Qal. Hebrew changes a verb's meaning by building it on different stems.`,
    1
  ),
  N: T(
    "Niphal",
    "stem",
    "passive or reflexive",
    "it was done, or done to oneself",
    'Usually the passive or reflexive of the basic meaning: "was broken", "hid himself".',
    4
  ),
  p: T(
    "Piel",
    "stem",
    "intensive, or bringing about a state",
    "done strongly, or made to be",
    'Often makes the action thorough or brings a state about: "broke" becomes "smashed to pieces"; "be holy" becomes "make holy".',
    5
  ),
  P: T("Pual", "stem", "passive of the Piel", "was done strongly to it", 'The passive of the Piel: "was made holy", "was praised".', 5),
  h: T(
    "Hiphil",
    "stem",
    "causative",
    "made it happen",
    'Causes someone to do something: "he heard" becomes "he made them hear" (announced); "he lived" becomes "he kept alive".',
    5
  ),
  H: T("Hophal", "stem", "passive of the Hiphil", "was made to (it was caused)", 'The passive of the Hiphil: "was caused to\u2026", "was made to lie down".', 5),
  t: T(
    "Hithpael",
    "stem",
    "reflexive or back-and-forth",
    "did it to themselves",
    'Action done to oneself or again and again: "sanctified himself", "prayed", "walked to and fro".',
    5
  ),
  v: T(
    "Hishtaphel",
    "stem",
    "a rare reflexive stem",
    "bowed down (a special form)",
    'A rare stem used for one important verb: \u05D4\u05B4\u05E9\u05B0\u05C1\u05EA\u05B7\u05BC\u05D7\u05B2\u05D5\u05B8\u05D4, "to bow down, to worship".',
    5
  ),
  Q: T("Qal passive", "stem", "simple passive", "it was done (simply)", "An old simple passive of the basic meaning.", 3),
  o: T("Polel", "stem", "intensive (rare form)", "done strongly", "A less common shape of the intensive stem (like the Piel).", 4),
  O: T("Polal", "stem", "intensive passive (rare)", "was done strongly to it", "The passive of the Polel.", 4),
  r: T("Hithpolel", "stem", "reflexive (rare)", "did it to themselves", "A less common shape of the reflexive stem (like the Hithpael).", 4),
  m: T("Poel", "stem", "intensive (rare form)", "done strongly", "A less common shape of the intensive stem.", 4),
  M: T("Poal", "stem", "intensive passive (rare)", "was done strongly to it", "The passive of the Poel.", 4),
  k: T("Palel", "stem", "intensive (rare form)", "done strongly", "A rare intensive stem.", 4),
  K: T("Pulal", "stem", "intensive passive (rare)", "was done strongly to it", "A rare intensive passive stem.", 4),
  l: T("Pilpel", "stem", "repeated or intensive", "done again and again", "Repeats part of the root to show repeated or intense action.", 4),
  L: T("Polpal", "stem", "passive of the Pilpel", "was done again and again to it", "The passive of the Pilpel.", 4),
  f: T("Hithpalpel", "stem", "reflexive of the Pilpel", "did it again and again to themselves", "A reflexive of the Pilpel.", 4),
  D: T("Nithpael", "stem", "passive-reflexive (rare)", "was done to oneself", "A rare passive-reflexive stem.", 4),
  u: T("Hothpaal", "stem", "passive-reflexive (rare)", "was done to oneself", "A rare passive-reflexive stem.", 4),
  c: T("Tiphil", "stem", "causative (rare)", "made it happen", "A rare causative stem.", 4),
  i: T("Pilel", "stem", "intensive (rare form)", "done strongly", "A rare intensive stem.", 4),
  j: T("Pealal", "stem", "intensive (rare form)", "done strongly", "A rare intensive stem.", 4),
  w: T("Nithpalel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  y: T("Nithpoel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  z: T("Hithpoel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4)
};
var AR_STEM = {
  q: T("Peal", "stem", "simple action", "the plain, basic meaning", "The basic Aramaic stem, like the Hebrew Qal.", 1),
  Q: T("Peil", "stem", "simple passive", "it was done", "The passive of the basic Aramaic stem.", 3),
  u: T("Hithpeel", "stem", "passive or reflexive", "it was done, or done to oneself", "The passive or reflexive of the basic Aramaic stem.", 4),
  p: T("Pael", "stem", "intensive", "done strongly", "The Aramaic intensive stem, like the Hebrew Piel.", 5),
  P: T("Ithpaal", "stem", "intensive passive or reflexive", "was done strongly", "Passive or reflexive of the Pael.", 5),
  M: T("Hithpaal", "stem", "intensive passive or reflexive", "was done strongly", "Passive or reflexive of the Pael.", 5),
  a: T("Aphel", "stem", "causative", "made it happen", "The Aramaic causative, like the Hebrew Hiphil.", 5),
  h: T("Haphel", "stem", "causative", "made it happen", "The Aramaic causative, like the Hebrew Hiphil.", 5),
  s: T("Saphel", "stem", "causative (rare)", "made it happen", "A rare Aramaic causative.", 4),
  e: T("Shaphel", "stem", "causative (rare)", "made it happen", "A rare Aramaic causative.", 4),
  H: T("Hophal", "stem", "causative passive", "was made to", "The passive of the causative.", 5),
  i: T("Ithpeel", "stem", "passive or reflexive", "it was done", "Passive or reflexive of the basic stem.", 4),
  t: T("Hishtaphel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  v: T("Ishtaphel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  w: T("Hithaphel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  o: T("Polel", "stem", "intensive (rare)", "done strongly", "A rare intensive stem.", 4),
  z: T("Ithpoel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  r: T("Hithpolel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  f: T("Hithpalpel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  b: T("Hephal", "stem", "causative passive (rare)", "was made to", "A rare causative passive.", 4),
  c: T("Tiphel", "stem", "causative (rare)", "made it happen", "A rare causative stem.", 4),
  m: T("Poel", "stem", "intensive (rare)", "done strongly", "A rare intensive stem.", 4),
  l: T("Palpel", "stem", "repeated action (rare)", "done again and again", "A rare repeating stem.", 4),
  L: T("Ithpalpel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  O: T("Ithpolel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
  G: T("Ittaphal", "stem", "causative passive (rare)", "was made to", "A rare causative passive.", 4)
};
var HB_FORM = {
  p: T(
    "Perfect",
    "verb form",
    "completed action (qatal)",
    "done \u2014 seen as complete",
    'Views an action as complete, often in the past: "God created". Prophets sometimes use it for the future, as if already certain \u2014 the "prophetic perfect".',
    3
  ),
  q: T(
    "Sequential perfect",
    "verb form",
    '"and then\u2026" in future or instructions (weqatal)',
    "and then it will happen",
    'With "and" joined in front, a perfect usually carries on a future or a set of instructions: "and you shall love the LORD your God".',
    4
  ),
  i: T(
    "Imperfect",
    "verb form",
    "incomplete or future action (yiqtol)",
    "will do, or keeps doing",
    'Action not complete: future, repeated or possible \u2014 "he will reign", "he would go up year by year".',
    3
  ),
  w: T(
    "Sequential imperfect",
    "verb form",
    '"and then\u2026" in a story (wayyiqtol)',
    "and then it happened",
    `Hebrew's main storytelling form: "And God said\u2026 and there was light." Each one moves the story to the next event.`,
    5
  ),
  u: T(
    "Conjunctive imperfect",
    "verb form",
    '"so that\u2026 / let it\u2026" after "and"',
    "so that it may happen",
    'After "and", an imperfect that expresses purpose or a wish: "so that I may build", "and let the people say".',
    4
  ),
  h: T("Cohortative", "verb form", '"let me / let us"', "let me\u2026 / let us\u2026", `Speaker's resolve or urging: "let us make man in our image".`, 5),
  j: T("Jussive", "verb form", '"let him / may it"', "let it be\u2026", 'A wish or mild command for someone else: "let there be light".', 5),
  v: T("Imperative", "verb form", "a command", "do it! (a command)", 'A direct command: "hear, O Israel", "go".', 5),
  r: T(
    "Active participle",
    "verb form",
    "one who does it; ongoing",
    "the one doing it (-ing)",
    'Describes someone by what they do, or ongoing action: "the one who keeps", "a shepherd" (literally "one who shepherds").',
    3
  ),
  s: T("Passive participle", "verb form", "one to whom it is done", "the one it is done to (-ed)", '"Blessed (is the man)", "written" \u2014 describes the result of an action.', 3),
  a: T(
    "Infinitive absolute",
    "verb form",
    "emphatic or adverb-like",
    "surely! (it doubles the verb)",
    'Often doubles a verb for emphasis: "you shall surely die" is literally "dying you shall die".',
    6
  ),
  c: T("Infinitive construct", "verb form", '"to \u2026" or "when \u2026"', "to do / when it happened", 'Like English "to\u2026": "to keep", or with a preposition "when he went".', 2)
};
var HB_STATE = {
  a: T("Absolute", "state", "stands on its own", "stands on its own", "The normal form of a noun, standing on its own.", 0),
  c: T(
    "Construct",
    "state",
    '"of" \u2014 linked to the next word',
    'linked to the next word ("of")',
    'Hebrew says "of" by changing the first word rather than adding a word: "house of David". The construct form leans on the word after it.',
    3
  ),
  d: T("Determined", "state", 'definite ("the")', 'a specific one ("the")', 'In Aramaic, "the" is shown by an ending \u2014 the determined state.', 2)
};
var HB_NOUN = {
  c: T(
    "Noun",
    "part of speech",
    "names a person, place, thing or idea",
    "a naming word",
    'A noun names something: a person, a place, a thing or an idea. Hebrew nouns also show gender and number, and change shape to say "of".',
    1,
    "naming word"
  ),
  g: T("Gentilic noun", "part of speech", "names a people group", 'the name of a people (like "Israelite")', 'Names a people or where someone is from: "the Philistines", "a Hittite".', 1, "people"),
  t: T("Title", "part of speech", "a title or special term", "a title (like Pharaoh)", 'A title or special term, like "Pharaoh" or "the adversary".', 1, "title"),
  p: T("Proper noun", "part of speech", "a name", "a name", "A name of a person, place or people.", 1, "name")
};
var HB_PROPER = {
  m: T("Man's name", "name type", "a man's name", "a man's name", "The name of a man."),
  f: T("Woman's name", "name type", "a woman's name", "a woman's name", "The name of a woman."),
  l: T("Place name", "name type", "a place name", "the name of a place", "The name of a place."),
  t: T("Title", "name type", "a title", "a title", "A title used as a name."),
  g: T("People group", "name type", "a people's name", "the name of a people", "The name of a people group.")
};
var HB_ADJ = {
  a: T("Adjective", "part of speech", "describes a noun", "a describing word", 'An adjective describes a noun: "good", "great", "holy".', 1, "describing"),
  c: T(
    "Cardinal number",
    "part of speech",
    "a number word",
    "a counting word (one, two, three)",
    'A counting number: one, two, seven. This data also files a few fixed words here, like "after", "between" and "very".',
    1,
    "number"
  ),
  g: T("Gentilic adjective", "part of speech", "belonging to a people", 'from a people (like "Hebrew")', 'Describes someone by their people: "a Hebrew man".', 1, "people"),
  o: T("Ordinal number", "part of speech", "first, second, third", "a ranking number (first, second)", "Puts things in order: first, second, seventh.", 1, "ordinal")
};
var HB_PRON = {
  p: T(
    "Personal pronoun",
    "part of speech",
    "I, you, he, she",
    "a stand-in word (I, you, he)",
    'A stand-alone pronoun. Hebrew verbs already show the person, so a written pronoun like \u05D0\u05B8\u05E0\u05B9\u05DB\u05B4\u05D9 ("I") often adds emphasis.',
    2,
    "stand-in"
  ),
  d: T("Demonstrative pronoun", "part of speech", "this, that", "a pointing word (this, that)", 'Points to something: "this", "that", "these".', 1, "pointing"),
  f: T("Indefinite pronoun", "part of speech", "someone, anything", 'a "someone" word', "Someone or something not named.", 1, "someone"),
  i: T("Interrogative pronoun", "part of speech", "who? what?", "a question word (who? what?)", 'Asks a question: \u05DE\u05B4\u05D9 "who?", \u05DE\u05B8\u05D4 "what?".', 1, "question"),
  r: T("Relative pronoun", "part of speech", "who, which, that", "a linking word (who, which)", 'Begins a description: "the one who\u2026".', 1, "who/which")
};
var HB_PARTICLE = {
  a: T("Particle", "part of speech", '"the", or calling out (O\u2026)', "a small marker word", 'A small marker; here mostly "the", or "O" when calling out to someone.', 1, "marker"),
  d: T(
    "Definite article",
    "part of speech",
    '"the"',
    'the word "the"',
    'Hebrew "the" (\u05D4\u05B7) is a single letter joined to the front of the word. Hebrew has no word for "a". Joined to an "-ing" word (a participle), "the" often means "the one who\u2026": "the going ones" is read "who went".',
    2,
    '"the"'
  ),
  e: T("Exhortation particle", "part of speech", "please, now", '"please" or "now"', 'Softens or urges a request: \u05E0\u05B8\u05D0, "please, now".', 2, "please"),
  i: T("Interrogative particle", "part of speech", "turns it into a question", "a question marker", "Turns a sentence into a yes/no question.", 2, "question"),
  j: T("Interjection", "part of speech", "behold!, oh!, alas!", "an exclamation (look!)", 'Grabs attention: \u05D4\u05B4\u05E0\u05B5\u05BC\u05D4, "behold!" \u2014 "look at this!"', 3, "exclaim"),
  m: T("Demonstrative particle", "part of speech", "this, that", "a pointing word", "Points to something near or far.", 1, "pointing"),
  n: T(
    "Negative particle",
    "part of speech",
    "not, no",
    'a "not" word',
    `Hebrew has several "not" words: \u05DC\u05B9\u05D0 for plain denials and lasting prohibitions ("you shall not"), \u05D0\u05B7\u05DC for an immediate "don't".`,
    3,
    '"not"'
  ),
  o: T(
    "Object marker",
    "part of speech",
    "marks the direct object (\u05D0\u05B5\u05EA)",
    "points to the thing it's done to",
    `\u05D0\u05B5\u05EA isn't translated; it marks the definite direct object: "God created \u05D0\u05B5\u05EA the heavens and \u05D0\u05B5\u05EA the earth".`,
    4,
    "object"
  ),
  r: T("Relative particle", "part of speech", "who, which, that (\u05D0\u05B2\u05E9\u05B6\u05C1\u05E8)", "a linking word (who, which)", '\u05D0\u05B2\u05E9\u05B6\u05C1\u05E8 links a description to a word: "the land which I will show you".', 1, "who/which"),
  c: T(
    "Linking particle",
    "part of speech",
    "for, that, if, when (\u05DB\u05B4\u05BC\u05D9)",
    "a linking word (for, that, if)",
    'Usually \u05DB\u05B4\u05BC\u05D9: it gives a reason ("for"), reports ("that"), sets a condition ("if") or contrasts ("but rather").',
    2,
    "linking"
  )
};
var HB_SUFFIX = {
  p: T(
    "Pronoun suffix",
    "ending",
    "his, her, my, them\u2026",
    "an ending meaning his, my, them\u2026",
    'Hebrew joins pronouns to the end of words: "his word", "he saw them", "with me".',
    2
  ),
  d: T("Directional ending", "ending", "toward", 'an ending meaning "toward"', 'An ending that means motion toward: "toward the land", "heavenward".', 2),
  h: T("Extra ending", "ending", "emphasis or poetry", "an extra ending", "An extra ending that adds emphasis or rhythm without changing the meaning.", 1),
  n: T("Extra ending", "ending", "emphasis or poetry", "an extra ending", "An extra ending (nun) that adds emphasis or rhythm without changing the meaning.", 1)
};
var HB_SIMPLE = {
  R: T(
    "Preposition",
    "part of speech",
    "in, to, from, with",
    "a position word (in, to, from)",
    "A preposition shows how things relate: in, to, from, with. Some are a single letter joined to the front of the next word.",
    1,
    "position"
  ),
  C: T(
    "Conjunction",
    "part of speech",
    "and, but, so",
    "a joining word (and, but)",
    'Hebrew "and" (\u05D5\u05B0) is one letter joined to the front of the next word. It can mean "and", "but", "then" or "so".',
    1,
    "joining"
  ),
  c: T(
    'Sequential "and"',
    "part of speech",
    '"and then" \u2014 joins events in order',
    'the "and then" word that moves the story forward',
    'The "and" joined to a storytelling or sequential verb. It ties each event to the one before: "and God said\u2026 and it was so".',
    2,
    "and then"
  ),
  D: T("Adverb", "part of speech", "how, when, where", "a how/when/where word", "Tells how, when or where something happens.", 1, "how/when")
};
var RD = T(
  'Preposition with "the"',
  "part of speech",
  "in the, to the, from the",
  'a position word with "the" joined in',
  'A one-letter preposition with "the" melted into it: \u05D1\u05B7\u05BC = "in the", \u05DC\u05B7 = "to the".',
  1,
  "position"
);
var push = (out, t) => {
  if (t)
    out.push(t);
};
function readCNG(s, out) {
  push(out, GR_CASE[s[0]]);
  push(out, NUMBER[s[1]]);
  push(out, GENDER[s[2]]);
}
function readGreekCode(code) {
  const out = [];
  const parts = code.trim().split("-");
  const head = parts[0];
  if (head === "V") {
    let m = parts[1] ?? "";
    const second = m.startsWith("2");
    if (second)
      m = m.slice(1);
    out.push(GR_POS.V);
    push(out, GR_TENSE[m[0]]);
    if (second)
      out.push(GR_SECOND);
    push(out, GR_VOICE[m[1]]);
    push(out, GR_MOOD[m[2]]);
    const rest = parts[2] ?? "";
    if (/^\d/.test(rest)) {
      push(out, PERSON[rest[0]]);
      push(out, NUMBER[rest[1]]);
    } else if (rest)
      readCNG(rest, out);
    for (const tag of parts.slice(3))
      push(out, GR_TAGS[tag]);
    return out;
  }
  const pos = GR_POS[head];
  if (!pos)
    return out;
  out.push(pos);
  const body = parts[1] ?? "";
  if (GR_INDECL[body]) {
    out.push(GR_INDECL[body]);
  } else if (head === "P" && /^\d/.test(body)) {
    push(out, PERSON[body[0]]);
    push(out, GR_CASE[body[1]]);
    push(out, NUMBER[body[2]]);
  } else if (head === "F" && /^\d/.test(body)) {
    push(out, PERSON[body[0]]);
    readCNG(body.slice(1), out);
  } else if (head === "S" && /^\d/.test(body)) {
    push(out, PERSON[body[0]]);
    readCNG(body.slice(2), out);
  } else if (["N", "A", "T", "P", "R", "C", "D", "K", "I", "X", "Q", "F", "S"].includes(head) && /^[NGDAV][SP][MFN]?$/.test(body)) {
    readCNG(body, out);
  } else if (GR_TAGS[body]) {
    out.push(GR_TAGS[body]);
  }
  for (const tag of parts.slice(2))
    push(out, GR_TAGS[tag]);
  return out;
}
function readHebrewPiece(p, aramaic) {
  const out = [];
  const k = p[0], t = p[1] ?? "";
  if (k === "V") {
    out.push(GR_POS.V);
    push(out, (aramaic ? AR_STEM : HB_STEM)[t]);
    const form = p[2] ?? "";
    push(out, HB_FORM[form]);
    const rest = p.slice(3);
    if (form === "r" || form === "s") {
      push(out, GENDER[rest[0]?.toUpperCase()]);
      push(out, NUMBER[rest[1]?.toUpperCase()]);
      push(out, HB_STATE[rest[2]]);
    } else if (/^\d/.test(rest)) {
      push(out, PERSON[rest[0]]);
      push(out, GENDER[rest[1]?.toUpperCase()]);
      push(out, NUMBER[rest[2]?.toUpperCase()]);
    }
    return out;
  }
  if (k === "N") {
    push(out, HB_NOUN[t]);
    if (t === "p") {
      push(out, HB_PROPER[p[2]]);
      return out;
    }
    push(out, GENDER[p[2]?.toUpperCase()]);
    push(out, NUMBER[p[3]?.toUpperCase()]);
    push(out, HB_STATE[p[4]]);
    return out;
  }
  if (k === "A") {
    push(out, HB_ADJ[t]);
    push(out, GENDER[p[2]?.toUpperCase()]);
    push(out, NUMBER[p[3]?.toUpperCase()]);
    push(out, HB_STATE[p[4]]);
    return out;
  }
  if (k === "P") {
    push(out, HB_PRON[t]);
    const rest = p.slice(2);
    if (/^\d/.test(rest)) {
      push(out, PERSON[rest[0]]);
      push(out, GENDER[rest[1]?.toUpperCase()]);
      push(out, NUMBER[rest[2]?.toUpperCase()]);
    } else {
      push(out, GENDER[rest[0]?.toUpperCase()]);
      push(out, NUMBER[rest[1]?.toUpperCase()]);
    }
    return out;
  }
  if (k === "S") {
    push(out, HB_SUFFIX[t]);
    const rest = p.slice(2);
    if (/^\d/.test(rest)) {
      push(out, PERSON[rest[0]]);
      push(out, GENDER[rest[1]?.toUpperCase()]);
      push(out, NUMBER[rest[2]?.toUpperCase()]);
    }
    return out;
  }
  if (k === "T") {
    push(out, HB_PARTICLE[t]);
    return out;
  }
  if (k === "R" && t === "d") {
    out.push(RD);
    return out;
  }
  push(out, HB_SIMPLE[k]);
  return out;
}
function readGrammar(code, gloss) {
  if (!code || !code.trim())
    return null;
  const raw = code.trim();
  if (/^[HA][A-Za-z]/.test(raw) && !raw.includes("-") && !/^(ADV|ARAM|HEB)$/.test(raw)) {
    const aramaic = raw[0] === "A";
    const pieces2 = raw.slice(1).split("/").filter(Boolean);
    const glosses = (gloss ?? "").split("/").map((g) => g.trim());
    const lastMain = pieces2.reduce((last, piece, i) => piece[0] === "S" ? last : i, -1);
    const segments2 = pieces2.map((piece, i) => ({
      gloss: glosses.length === pieces2.length ? glosses[i] || void 0 : void 0,
      role: piece[0] === "S" ? "end" : i < lastMain ? "front" : "main",
      parts: readHebrewPiece(piece, aramaic)
    })).filter((s) => s.parts.length);
    if (!segments2.length)
      return null;
    return { code: raw, language: aramaic ? "aramaic" : "hebrew", segments: segments2 };
  }
  const pieces = raw.split(/\s*\+\s*/).map((p) => p.includes("=") ? p.slice(p.indexOf("=") + 1) : p);
  const segments = pieces.map((piece, i) => ({
    gloss: pieces.length === 1 ? gloss?.trim() || void 0 : void 0,
    role: pieces.length > 1 ? "joined" : "main",
    parts: readGreekCode(piece)
  })).filter((s) => s.parts.length);
  if (!segments.length)
    return null;
  return { code: raw, language: "greek", segments };
}
function keyPart(r) {
  let best = null;
  for (const s of r.segments)
    for (const p of s.parts)
      if ((p.weight ?? 0) >= 3 && (!best || (p.weight ?? 0) > (best.weight ?? 0)))
        best = p;
  return best;
}
function scholarLine(r) {
  return r.segments.map((s) => s.parts.map((p) => p.term).join(" \xB7 ")).join("  +  ");
}

// src/morphParser.ts
function parseMorph(code) {
  const r = readGrammar(code);
  if (!r)
    return null;
  const parts = r.segments.flatMap((s) => s.parts);
  const key = keyPart(r);
  return {
    raw: r.code,
    language: r.language === "greek" ? "greek" : "hebrew",
    components: parts.map((p) => ({ tech: p.term, plain: p.short })),
    techLine: scholarLine(r),
    plainLine: r.segments.map((s) => s.parts.map((p) => p.short).join(" \xB7 ")).join("  +  "),
    isSignificant: !!key,
    note: key?.learn
  };
}

// src/interlinear.ts
var greekData = {};
var hebrewData = {};
var lxxData = {};
var strongsDefs = {};
var lxxDefs = {};
var lsjDefs = {};
var morphCodes = {};
var _pluginDir = "";
var _vaultAdapter = null;
function initLazyLoader(pluginDir, adapter2) {
  _pluginDir = pluginDir;
  _vaultAdapter = adapter2;
  lazyBooks.clear();
  lazyLoading.clear();
}
var lazyBooks = /* @__PURE__ */ new Map();
var lazyLoading = /* @__PURE__ */ new Map();
async function getLazyBook(subdir, bookName) {
  const key = `${subdir}:${bookName}`;
  const cached = lazyBooks.get(key);
  if (cached) {
    lazyBooks.delete(key);
    lazyBooks.set(key, cached);
    return cached;
  }
  const pending2 = lazyLoading.get(key);
  if (pending2)
    return pending2;
  if (!_vaultAdapter || !_pluginDir)
    return null;
  const path = normalizePath(`${_pluginDir}/${subdir}/${bookName.replace(/[/:*?"<>|]/g, "_")}.json`);
  const task = _vaultAdapter.read(path).then((raw) => {
    const data = normalizeKeys(JSON.parse(raw));
    if (lazyBooks.size >= 3)
      lazyBooks.delete(lazyBooks.keys().next().value);
    lazyBooks.set(key, data);
    return data;
  }).catch(() => null).finally(() => lazyLoading.delete(key));
  lazyLoading.set(key, task);
  return task;
}
var ROMAN_PREFIX = [
  ["III ", "3 "],
  ["II ", "2 "],
  ["I ", "1 "]
  // longest first to avoid partial match
];
function normalizeKeys(data) {
  const out = {};
  for (const [key, val] of Object.entries(data)) {
    let k = key;
    for (const [roman, arabic] of ROMAN_PREFIX) {
      if (k.startsWith(roman)) {
        k = arabic + k.slice(roman.length);
        break;
      }
    }
    const match = k.match(/^(.+?)\s+(\d+:\d+.*)$/);
    if (match) {
      const normBook = normalizeBookName(match[1]);
      if (normBook)
        k = `${normBook} ${match[2]}`;
    }
    out[k] = val;
  }
  return out;
}
var hasGreek = false;
var hasHebrew = false;
var hasLXX = false;
function setGreekData(data) {
  greekData = normalizeKeys(data);
  hasGreek = true;
  INTERLINEAR_CACHE.clear();
}
function setHebrewData(data) {
  hebrewData = normalizeKeys(data);
  hasHebrew = true;
  INTERLINEAR_CACHE.clear();
}
function setLXXData(data) {
  lxxData = normalizeKeys(data);
  hasLXX = true;
  INTERLINEAR_CACHE.clear();
}
function setStrongsData(data) {
  strongsDefs = data;
}
function setLXXDefsData(data) {
  lxxDefs = data;
}
function setLSJData(data) {
  lsjDefs = data;
}
function setMorphData(data) {
  morphCodes = data;
}
function expandMorphCode(code) {
  const parsed = parseMorph(code);
  return parsed ? parsed.techLine : morphCodes[code] || code;
}
function getDetailedMorph(code) {
  return parseMorph(code);
}
function getGreekData() {
  return greekData;
}
function getHebrewData() {
  return hebrewData;
}
function getLXXData() {
  return lxxData;
}
var INTERLINEAR_CACHE = /* @__PURE__ */ new Map();
var STRONGS_CACHE = /* @__PURE__ */ new Map();
var FETCH_TIMEOUT_MS = 6e3;
var _activeWords = null;
var _activeRef = null;
function setActiveInterlinear(ref, words) {
  _activeRef = ref;
  _activeWords = words;
}
function clearActiveInterlinear() {
  _activeRef = null;
  _activeWords = null;
}
function getActiveInterlinear() {
  if (!_activeRef || !_activeWords)
    return null;
  return { ref: _activeRef, words: _activeWords };
}
var BOLLS_BOOK_ID = {
  "Genesis": 1,
  "Exodus": 2,
  "Leviticus": 3,
  "Numbers": 4,
  "Deuteronomy": 5,
  "Joshua": 6,
  "Judges": 7,
  "Ruth": 8,
  "1 Samuel": 9,
  "2 Samuel": 10,
  "1 Kings": 11,
  "2 Kings": 12,
  "1 Chronicles": 13,
  "2 Chronicles": 14,
  "Ezra": 15,
  "Nehemiah": 16,
  "Esther": 17,
  "Job": 18,
  "Psalms": 19,
  "Proverbs": 20,
  "Ecclesiastes": 21,
  "Song of Solomon": 22,
  "Isaiah": 23,
  "Jeremiah": 24,
  "Lamentations": 25,
  "Ezekiel": 26,
  "Daniel": 27,
  "Hosea": 28,
  "Joel": 29,
  "Amos": 30,
  "Obadiah": 31,
  "Jonah": 32,
  "Micah": 33,
  "Nahum": 34,
  "Habakkuk": 35,
  "Zephaniah": 36,
  "Haggai": 37,
  "Zechariah": 38,
  "Malachi": 39,
  "Matthew": 40,
  "Mark": 41,
  "Luke": 42,
  "John": 43,
  "Acts": 44,
  "Romans": 45,
  "1 Corinthians": 46,
  "2 Corinthians": 47,
  "Galatians": 48,
  "Ephesians": 49,
  "Philippians": 50,
  "Colossians": 51,
  "1 Thessalonians": 52,
  "2 Thessalonians": 53,
  "1 Timothy": 54,
  "2 Timothy": 55,
  "Titus": 56,
  "Philemon": 57,
  "Hebrews": 58,
  "James": 59,
  "1 Peter": 60,
  "2 Peter": 61,
  "1 John": 62,
  "2 John": 63,
  "3 John": 64,
  "Jude": 65,
  "Revelation": 66
};
function fetchWithTimeout(url, ms = FETCH_TIMEOUT_MS) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(url, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}
function compactToWord(w, lang) {
  return { english: w.e, original: w.o, transliteration: w.t, strongsNum: w.s, morph: w.m, language: lang };
}
async function fetchInterlinear(ref, language, version = "KJV", isFallback = false) {
  const selected = expandRef(ref);
  if (selected.length > 1) {
    const result = [];
    for (const { chapter, verse } of selected) {
      result.push(...await fetchInterlinear({
        ...ref,
        chapter,
        verseStart: verse,
        verseEnd: void 0,
        chapterEnd: void 0,
        chapterOnly: false,
        additionalVerses: void 0
      }, language, version, isFallback));
    }
    return result;
  }
  if (version === "LXX")
    await ensureVersificationData();
  const isLXX = version === "LXX";
  const isOT = OT_BOOKS.has(ref.book);
  const lang = isOT && !isLXX ? "hebrew" : "greek";
  const cacheKey2 = `${refToString(ref)}|${language}|${version}`;
  if (INTERLINEAR_CACHE.has(cacheKey2)) {
    console.debug(`Hyperbible interlinear: cache hit for "${cacheKey2}"`);
    return INTERLINEAR_CACHE.get(cacheKey2);
  }
  const useLXX = isOT && isLXX;
  const store = useLXX ? lxxData : lang === "greek" ? greekData : hebrewData;
  const hasData = useLXX ? hasLXX : lang === "greek" ? hasGreek : hasHebrew;
  let lookupRef = ref;
  if (useLXX) {
    lookupRef = mapToSwete(ref);
    console.debug(`Hyperbible: LXX Mapping ${refToString(ref)} -> ${refToString(lookupRef)}`);
  }
  console.debug(`Hyperbible interlinear: lang=${lang} isLXX=${isLXX} hasData=${hasData} ref="${refToString(lookupRef)}"`);
  if (hasData) {
    const words = lookupOffline(lookupRef, store, lang);
    if (words.length > 0 && words[0].original !== "\u2014") {
      if (INTERLINEAR_CACHE.size >= 128)
        INTERLINEAR_CACHE.delete(INTERLINEAR_CACHE.keys().next().value);
      INTERLINEAR_CACHE.set(cacheKey2, words);
      return words;
    }
  }
  if (_vaultAdapter) {
    const bookData = useLXX ? await getLazyBook("lxx-books", lookupRef.book) : lang === "hebrew" ? await getLazyBook("hebrew-books", lookupRef.book) : await getLazyBook("greek-books", lookupRef.book);
    if (bookData) {
      const words = lookupOffline(lookupRef, bookData, lang);
      if (words.length > 0 && words[0].original !== "\u2014") {
        if (INTERLINEAR_CACHE.size >= 128)
          INTERLINEAR_CACHE.delete(INTERLINEAR_CACHE.keys().next().value);
        INTERLINEAR_CACHE.set(cacheKey2, words);
        return words;
      }
    }
  }
  try {
    const end = ref.verseEnd ?? ref.verseStart;
    const allWords = [];
    for (let v = ref.verseStart; v <= end; v++) {
      allWords.push(...await fetchBollsVerse(ref.book, ref.chapter, v, lang, version));
    }
    if (allWords.length > 0) {
      INTERLINEAR_CACHE.set(cacheKey2, allWords);
      return allWords;
    }
  } catch (e) {
    console.warn("Hyperbible: online interlinear fetch failed", e);
  }
  let fallback = getSampleInterlinear(ref, lang);
  const hasRealData = fallback.length > 0 && fallback[0].original !== "\u2014";
  if (!hasRealData && !isFallback) {
    const altLang = language === "hebrew" ? "greek" : "hebrew";
    const altVer = altLang === "greek" && isOT ? "LXX" : "KJV";
    if (!(altLang === "hebrew" && !isOT)) {
      const altWords = await fetchInterlinear(ref, altLang, altVer, true);
      if (altWords.length > 0 && altWords[0].original !== "\u2014") {
        return altWords;
      }
    }
  }
  INTERLINEAR_CACHE.set(cacheKey2, fallback);
  return fallback;
}
function lookupOffline(ref, store, lang) {
  const end = ref.verseEnd ?? ref.verseStart;
  const words = [];
  for (let v = ref.verseStart; v <= end; v++) {
    const key = `${ref.book} ${ref.chapter}:${v}`;
    const compact = store[key];
    if (!compact) {
      const sample = Object.keys(store).slice(0, 10).join(", ");
      console.debug(`Hyperbible interlinear miss for "${key}". Store has ${Object.keys(store).length} entries. Sample keys: ${sample}`);
    }
    if (compact)
      for (const w of compact)
        words.push(compactToWord(w, lang));
  }
  for (const v of ref.additionalVerses ?? []) {
    const compact = store[`${ref.book} ${ref.chapter}:${v}`];
    if (compact)
      for (const w of compact)
        words.push(compactToWord(w, lang));
  }
  if (words.length === 0) {
    words.push({
      english: "(no interlinear data for this verse)",
      original: "\u2014",
      transliteration: "",
      strongsNum: "",
      language: lang
    });
  }
  return words;
}
async function fetchBollsVerse(book, chapter, verse, lang, version = "KJV") {
  const bookId = BOLLS_BOOK_ID[book];
  if (!bookId)
    return [];
  let translation;
  if (lang === "hebrew") {
    translation = "OSMHB";
  } else if (version === "LXX" || OT_BOOKS.has(book)) {
    translation = "LXXM";
  } else {
    translation = "THGNT";
  }
  const res = await fetchWithTimeout(
    `https://bolls.life/get-text/${translation}/${bookId}/${chapter}/${verse}/`
  );
  if (!res.ok)
    return [];
  return parseBollsResponse(await res.json(), lang);
}
function parseBollsResponse(raw, lang) {
  const words = [];
  try {
    for (const verseObj of Array.isArray(raw) ? raw : [raw]) {
      const tokens = verseObj?.text;
      if (!Array.isArray(tokens))
        continue;
      for (const token of tokens) {
        if (typeof token === "string" || !token)
          continue;
        const original = String(token.text ?? token.word ?? "").trim();
        if (!original)
          continue;
        const englishRaw = [
          token.gloss,
          token.english,
          token.word_english,
          token.lemma_gloss,
          token.translation,
          token.kjv_def
        ].find((v) => v && String(v).trim().length > 0);
        const english = englishRaw ? String(englishRaw).trim() : "";
        const translit = String(token.transliteration ?? token.translit ?? "").trim();
        const rawStrongs = String(
          token.strongs ?? token.strong ?? token.strongs_number ?? ""
        );
        const digits = rawStrongs.replace(/[^0-9]/g, "");
        const prefix = lang === "greek" ? "G" : "H";
        const normDigits = digits ? String(parseInt(digits, 10)) : "";
        const strongsNum = normDigits ? `${prefix}${normDigits}` : "";
        const morph = String(token.morph ?? token.parsing_info ?? "").trim();
        words.push({ english, original, transliteration: translit, strongsNum, language: lang, morph });
      }
    }
  } catch (e) {
    console.warn("Hyperbible: bolls.life parse error", e);
  }
  return words;
}
async function fetchStrongsDefinition(strongsNum) {
  if (!strongsNum)
    return null;
  const normalized = strongsNum.toUpperCase().match(/^([GH])0*(\d+)(?:[A-Z])?$/);
  if (!normalized)
    return null;
  strongsNum = `${normalized[1]}${Number(normalized[2])}`;
  if (STRONGS_CACHE.has(strongsNum))
    return STRONGS_CACHE.get(strongsNum);
  const shard = `${normalized[1]}${Math.floor(Number(normalized[2]) / 100)}`;
  await ensureData(`definitions/strongs-${shard}.json`, (data) => Object.assign(strongsDefs, data));
  if (strongsNum.startsWith("G")) {
    await ensureData(`definitions/lxx-${shard}.json`, (data) => Object.assign(lxxDefs, data));
    await ensureData(`definitions/lsj-${shard}.json`, (data) => Object.assign(lsjDefs, data));
  }
  const isGreek = strongsNum.startsWith("G");
  const lang = isGreek ? "greek" : "hebrew";
  const lxxEntry = lxxDefs[strongsNum];
  if (lxxEntry) {
    const lsj = lsjDefs[strongsNum];
    const def = {
      number: strongsNum,
      original: lxxEntry.o,
      transliteration: lxxEntry.t,
      phonetic: "",
      definition: lsj ? lsj : lxxEntry.g + (lxxEntry.d ? "\n\n" + lxxEntry.d : ""),
      biblical: lsj ? lxxEntry.d || lxxEntry.g : void 0,
      language: lang
    };
    if (STRONGS_CACHE.size >= 256)
      STRONGS_CACHE.delete(STRONGS_CACHE.keys().next().value);
    STRONGS_CACHE.set(strongsNum, def);
    return def;
  }
  const localEntry = strongsDefs[strongsNum];
  if (localEntry) {
    const lsj = lsjDefs[strongsNum];
    const def = {
      number: strongsNum,
      original: localEntry.o,
      transliteration: localEntry.t,
      phonetic: localEntry.g ?? "",
      definition: lsj ? lsj : localEntry.d ?? "Definition unavailable.",
      biblical: lsj ? localEntry.d || localEntry.g : void 0,
      language: lang
    };
    if (STRONGS_CACHE.size >= 256)
      STRONGS_CACHE.delete(STRONGS_CACHE.keys().next().value);
    STRONGS_CACHE.set(strongsNum, def);
    return def;
  }
  try {
    const langPath = isGreek ? "greek" : "hebrew";
    const padded = strongsNum.replace(/\D/g, "").padStart(4, "0");
    const res = await fetchWithTimeout(
      `https://cdn.jsdelivr.net/gh/openscriptures/strongs@master/dict/${langPath}/${padded}.json`,
      4e3
    );
    if (res.ok) {
      const data = await res.json();
      const def = {
        number: strongsNum,
        original: String(data.lemma ?? data.word ?? "").trim(),
        transliteration: String(data.xlit ?? data.translit ?? "").trim(),
        phonetic: String(data.pron ?? data.pronounce ?? "").trim(),
        definition: String(data.strongs_def ?? data.kjv_def ?? data.derivation ?? "Definition unavailable.").trim(),
        language: lang
      };
      if (STRONGS_CACHE.size >= 256)
        STRONGS_CACHE.delete(STRONGS_CACHE.keys().next().value);
      STRONGS_CACHE.set(strongsNum, def);
      return def;
    }
  } catch (e) {
    console.warn(`Hyperbible: openscriptures CDN failed for ${strongsNum}`, e);
  }
  try {
    const res = await fetchWithTimeout(`https://bolls.life/strongs/${strongsNum}/`, 4e3);
    if (res.ok) {
      const data = await res.json();
      const def = {
        number: strongsNum,
        original: String(data.original_word ?? data.lemma ?? "").trim(),
        transliteration: String(data.transliteration ?? data.xlit ?? "").trim(),
        phonetic: String(data.phonetic ?? data.pronunciation ?? "").trim(),
        definition: String(data.strongs_def ?? data.definition ?? data.short_def ?? "Definition unavailable.").trim(),
        language: lang
      };
      if (STRONGS_CACHE.size >= 256)
        STRONGS_CACHE.delete(STRONGS_CACHE.keys().next().value);
      STRONGS_CACHE.set(strongsNum, def);
      return def;
    }
  } catch (e) {
    console.warn(`Hyperbible: bolls.life strongs failed for ${strongsNum}`, e);
  }
  return null;
}
function getSampleInterlinear(ref, language) {
  const key = refToString(ref);
  if (language === "greek" && SAMPLE_GREEK[key])
    return SAMPLE_GREEK[key];
  if (language === "hebrew" && SAMPLE_HEBREW[key])
    return SAMPLE_HEBREW[key];
  return [{
    english: "Add strongs-greek.json / strongs-hebrew.json to plugin folder for offline interlinear.",
    original: "\u2014",
    transliteration: "",
    strongsNum: "",
    language
  }];
}
var SAMPLE_GREEK = {
  "John 3:16": [
    { english: "For/thus", original: "\u039F\u1F55\u03C4\u03C9\u03C2", transliteration: "Hout\u014Ds", strongsNum: "G3779", language: "greek" },
    { english: "indeed", original: "\u03B3\u1F70\u03C1", transliteration: "gar", strongsNum: "G1063", language: "greek" },
    { english: "loved", original: "\u1F20\u03B3\u03AC\u03C0\u03B7\u03C3\u03B5\u03BD", transliteration: "\u0113gap\u0113sen", strongsNum: "G25", language: "greek" },
    { english: "God", original: "\u1F41 \u03B8\u03B5\u1F78\u03C2", transliteration: "ho theos", strongsNum: "G2316", language: "greek" },
    { english: "the world", original: "\u03C4\u1F78\u03BD \u03BA\u03CC\u03C3\u03BC\u03BF\u03BD", transliteration: "ton kosmon", strongsNum: "G2889", language: "greek" },
    { english: "only begotten", original: "\u03BC\u03BF\u03BD\u03BF\u03B3\u03B5\u03BD\u1FC6", transliteration: "monogen\u0113", strongsNum: "G3439", language: "greek" },
    { english: "Son", original: "\u03C5\u1F31\u03CC\u03BD", transliteration: "huion", strongsNum: "G5207", language: "greek" },
    { english: "believing", original: "\u03C0\u03B9\u03C3\u03C4\u03B5\u03CD\u03C9\u03BD", transliteration: "pisteu\u014Dn", strongsNum: "G4100", language: "greek" },
    { english: "perish", original: "\u1F00\u03C0\u03CC\u03BB\u03B7\u03C4\u03B1\u03B9", transliteration: "apol\u0113tai", strongsNum: "G622", language: "greek" },
    { english: "eternal", original: "\u03B1\u1F30\u03CE\u03BD\u03B9\u03BF\u03BD", transliteration: "ai\u014Dnion", strongsNum: "G166", language: "greek" },
    { english: "life", original: "\u03B6\u03C9\u03AE\u03BD", transliteration: "z\u014D\u0113n", strongsNum: "G2222", language: "greek" }
  ],
  "Romans 3:23": [
    { english: "all", original: "\u03C0\u03AC\u03BD\u03C4\u03B5\u03C2", transliteration: "pantes", strongsNum: "G3956", language: "greek" },
    { english: "sinned", original: "\u1F25\u03BC\u03B1\u03C1\u03C4\u03BF\u03BD", transliteration: "h\u0113marton", strongsNum: "G264", language: "greek" },
    { english: "fall short of", original: "\u1F51\u03C3\u03C4\u03B5\u03C1\u03BF\u1FE6\u03BD\u03C4\u03B1\u03B9", transliteration: "husterountai", strongsNum: "G5302", language: "greek" },
    { english: "the glory", original: "\u03B4\u03CC\u03BE\u03B7\u03C2", transliteration: "dox\u0113s", strongsNum: "G1391", language: "greek" },
    { english: "of God", original: "\u03B8\u03B5\u03BF\u1FE6", transliteration: "theou", strongsNum: "G2316", language: "greek" }
  ]
};
var BIBLE_BOOKS_NAMES = [
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
  "Matthew",
  "Mark",
  "Luke",
  "John",
  "Acts",
  "Romans",
  "1 Corinthians",
  "2 Corinthians",
  "Galatians",
  "Ephesians",
  "Philippians",
  "Colossians",
  "1 Thessalonians",
  "2 Thessalonians",
  "1 Timothy",
  "2 Timothy",
  "Titus",
  "Philemon",
  "Hebrews",
  "James",
  "1 Peter",
  "2 Peter",
  "1 John",
  "2 John",
  "3 John",
  "Jude",
  "Revelation",
  "Tobit",
  "Judith",
  "1 Maccabees",
  "2 Maccabees",
  "3 Maccabees",
  "4 Maccabees",
  "Wisdom",
  "Sirach",
  "Baruch",
  "1 Esdras",
  "Epistle of Jeremiah",
  "Susanna",
  "Bel and the Dragon",
  "1 Enoch",
  "Psalms of Solomon",
  "Odes",
  "Sirach Prologue",
  "Tobit (S)",
  "Daniel (Th)",
  "Susanna (Th)",
  "Bel (Th)"
];
var OT_BOOKS = /* @__PURE__ */ new Set([...BIBLE_BOOKS_NAMES.slice(0, 39), ...BIBLE_BOOKS_NAMES.slice(66)]);
var NT_BOOKS = new Set(BIBLE_BOOKS_NAMES.slice(39, 66));
var SAMPLE_HEBREW = {
  "Genesis 1:1": [
    { english: "In the beginning", original: "\u05D1\u05B0\u05BC\u05E8\u05B5\u05D0\u05E9\u05B4\u05C1\u05D9\u05EA", transliteration: "b\u0259r\u0113\u02BE\u0161\xEEt", strongsNum: "H7225", language: "hebrew" },
    { english: "created", original: "\u05D1\u05B8\u05BC\u05E8\u05B8\u05D0", transliteration: "b\u0101r\u0101\u02BE", strongsNum: "H1254", language: "hebrew" },
    { english: "God", original: "\u05D0\u05B1\u05DC\u05B9\u05D4\u05B4\u05D9\u05DD", transliteration: "\u02BE\u0115l\u014Dh\xEEm", strongsNum: "H430", language: "hebrew" },
    { english: "the heavens", original: "\u05D4\u05B7\u05E9\u05B8\u05BC\u05C1\u05DE\u05B7\u05D9\u05B4\u05DD", transliteration: "ha\u0161\u0161\u0101mayim", strongsNum: "H8064", language: "hebrew" },
    { english: "and the earth", original: "\u05D5\u05B0\u05D0\u05B5\u05EA \u05D4\u05B8\u05D0\u05B8\u05E8\u05B6\u05E5", transliteration: "w\u0259\u02BE\u0113t h\u0101\u02BE\u0101re\u1E63", strongsNum: "H776", language: "hebrew" }
  ],
  "Psalms 23:1": [
    { english: "The LORD", original: "\u05D9\u05B0\u05D4\u05D5\u05B8\u05D4", transliteration: "YHWH", strongsNum: "H3068", language: "hebrew" },
    { english: "shepherds me", original: "\u05E8\u05B9\u05E2\u05B4\u05D9", transliteration: "r\u014D\u02BF\xEE", strongsNum: "H7462", language: "hebrew" },
    { english: "I shall not", original: "\u05DC\u05B9\u05D0", transliteration: "l\u014D\u02BE", strongsNum: "H3808", language: "hebrew" },
    { english: "lack", original: "\u05D0\u05B6\u05D7\u05B0\u05E1\u05B8\u05E8", transliteration: "\u02BEe\u1E25s\u0101r", strongsNum: "H2637", language: "hebrew" }
  ]
};

// src/searchIndex.ts
var kjvStore = {};
function setKJVStoreRef(data) {
  kjvStore = data;
  kjvLowerCache = null;
  kjvTokenCache = null;
}
var kjvLowerCache = null;
var kjvTokenCache = null;

// src/fetcher.ts
function sourceLabel(v) {
  if (v.requested)
    return `${v.requested} unavailable \xB7 showing KJV`;
  if (v.source === "api")
    return `${v.version} \xB7 bible-api.com`;
  if (v.source === "cache")
    return `${v.version} \xB7 saved copy`;
  return v.version === "LXX" ? "Swete LXX \xB7 offline" : `${v.version} \xB7 offline`;
}
var CACHE = /* @__PURE__ */ new Map();
var TTL = 24 * 60 * 60 * 1e3;
var kjvData = {};
var sweteData = {};
var formattedKJV = {};
var enochSupplement = {};
function getFormattedKJV(key) {
  return formattedKJV[key];
}
function setSweteData(data) {
  sweteData = data;
}
function setKJVData(data) {
  const BOOK_ALIASES = {
    "Revelation of John": "Revelation",
    "Song of Songs": "Song of Solomon",
    "Psalms": "Psalms"
    // already canonical, no-op
  };
  const ROMAN = {
    "III ": "3 ",
    "II ": "2 ",
    "I ": "1 "
    // longest first
  };
  const normalized = {};
  for (const [key, val] of Object.entries(data)) {
    let k = key;
    for (const [roman, arabic] of Object.entries(ROMAN)) {
      if (k.startsWith(roman)) {
        k = arabic + k.slice(roman.length);
        break;
      }
    }
    for (const [alias, canonical] of Object.entries(BOOK_ALIASES)) {
      if (k.startsWith(alias + " ")) {
        k = canonical + k.slice(alias.length);
        break;
      }
    }
    k = k.replace(/^([123])([A-Z][a-z])/, "$1 $2");
    normalized[k] = val;
  }
  kjvData = normalized;
  setKJVStoreRef(kjvData);
  setVerseRefs(Object.keys(kjvData));
  CACHE.clear();
}
function getKJVData() {
  return kjvData;
}
async function ensureKJVData() {
  await ensureData("kjv.json", setKJVData);
  await ensureData("kjv-formatted.json", (data) => {
    formattedKJV = data;
  });
}
function cacheKey(ref, ver) {
  return `${ref}|${ver}`;
}
function fromCache(ref, ver) {
  const key = cacheKey(ref, ver);
  const e = CACHE.get(key);
  if (!e)
    return null;
  if (Date.now() > e.exp) {
    CACHE.delete(key);
    return null;
  }
  return { ...e.result, source: "cache" };
}
function toCache(r, requestedVersion = r.version) {
  if (CACHE.size >= 256)
    CACHE.delete(CACHE.keys().next().value);
  CACHE.set(cacheKey(r.reference, requestedVersion), { result: r, exp: Date.now() + TTL });
}
var KJV_LOOKUP_ALIASES = {
  // Some KJV JSON builds use these long-form or alternate names
  "Revelation": "Revelation of John",
  "Song of Solomon": "Song of Songs",
  // Roman-numeral fallbacks for KJV JSON builds where setKJVData
  // normalization may not have caught every variant
  "1 Samuel": "I Samuel",
  "2 Samuel": "II Samuel",
  "1 Kings": "I Kings",
  "2 Kings": "II Kings",
  "1 Chronicles": "I Chronicles",
  "2 Chronicles": "II Chronicles",
  "1 Corinthians": "I Corinthians",
  "2 Corinthians": "II Corinthians",
  "1 Thessalonians": "I Thessalonians",
  "2 Thessalonians": "II Thessalonians",
  "1 Timothy": "I Timothy",
  "2 Timothy": "II Timothy",
  "1 Peter": "I Peter",
  "2 Peter": "II Peter",
  "1 John": "I John",
  "2 John": "II John",
  "3 John": "III John"
};
function resolveBookName(book, chapter) {
  if (kjvData[`${book} ${chapter}:1`] !== void 0)
    return book;
  const alt = KJV_LOOKUP_ALIASES[book];
  if (alt !== void 0 && kjvData[`${alt} ${chapter}:1`] !== void 0)
    return alt;
  const glued = book.replace(/^([123]) /, "$1");
  if (glued !== book && kjvData[`${glued} ${chapter}:1`] !== void 0)
    return glued;
  return book;
}
var SWETE_BOOK_MAP = {
  // ── Canonical OT ──────────────────────────────────────────────────────────
  "Genesis": "Gen",
  "Exodus": "Exo",
  "Leviticus": "Lev",
  "Numbers": "Num",
  "Deuteronomy": "Deu",
  "Joshua": "Jos",
  "Judges": "Jdg",
  "Ruth": "Rut",
  "1 Samuel": "1Sa",
  "2 Samuel": "2Sa",
  "1 Kings": "1Ki",
  "2 Kings": "2Ki",
  "1 Chronicles": "1Ch",
  "2 Chronicles": "2Ch",
  "Ezra": "Ezr",
  "Nehemiah": "Neh",
  "Esther": "Est",
  "Job": "Job",
  "Psalms": "Psa",
  "Proverbs": "Pro",
  "Ecclesiastes": "Ecc",
  "Song of Solomon": "Sol",
  "Isaiah": "Isa",
  "Jeremiah": "Jer",
  "Lamentations": "Lam",
  "Ezekiel": "Eze",
  "Daniel": "Dan",
  "Hosea": "Hos",
  "Joel": "Joe",
  "Amos": "Amo",
  "Obadiah": "Oba",
  "Jonah": "Jon",
  "Micah": "Mic",
  "Nahum": "Nah",
  "Habakkuk": "Hab",
  "Zephaniah": "Zep",
  "Haggai": "Hag",
  "Zechariah": "Zec",
  "Malachi": "Mal",
  // ── Apocrypha / Deuterocanonical ──────────────────────────────────────────
  "1 Esdras": "1Es",
  "Tobit": "Tob",
  "Tobit (S)": "Tbs",
  "Judith": "Jdt",
  "Wisdom": "Wis",
  "Sirach": "Sir",
  "Sirach Prologue": "Sip",
  "Baruch": "Bar",
  "Epistle of Jeremiah": "Epj",
  "Daniel (Th)": "Dat",
  "Susanna": "Sus",
  "Susanna (Th)": "Sut",
  "Bel and the Dragon": "Bel",
  "Bel (Th)": "Bet",
  "1 Maccabees": "1Ma",
  "2 Maccabees": "2Ma",
  "3 Maccabees": "3Ma",
  "4 Maccabees": "4Ma",
  "Psalms of Solomon": "Pss",
  "1 Enoch": "1En",
  "Odes": "Ode"
};
function lookupSwete(engRef) {
  const refStr = refToString(engRef);
  const pairs = [];
  for (const { chapter, verse } of expandRef(engRef)) {
    const ref = mapToSwete({
      ...engRef,
      chapter,
      verseStart: verse,
      verseEnd: void 0,
      chapterEnd: void 0,
      chapterOnly: false,
      additionalVerses: void 0
    });
    const sweteBook = SWETE_BOOK_MAP[ref.book];
    const txt = sweteData[sweteBook]?.[ref.chapter]?.[ref.verseStart];
    if (txt)
      pairs.push(txt);
  }
  if (pairs.length === 0) {
    return { reference: refStr, text: `[${refStr} \u2014 verse not in LXX data]`, version: "LXX", source: "local" };
  }
  return { reference: refStr, text: pairs.join(" "), version: "LXX", source: "local" };
}
function lookupLocal(ref, version = "KJV") {
  if (version === "LXX")
    return lookupSwete(ref);
  const pairs = [];
  let supplementUsed = false;
  for (const { chapter, verse } of expandRef(ref)) {
    const bookName = resolveBookName(ref.book, chapter);
    const key = `${bookName} ${chapter}:${verse}`;
    const text = kjvData[key] ?? enochSupplement[key];
    if (!kjvData[key] && text)
      supplementUsed = true;
    if (text)
      pairs.push({ v: chapter * 1e3 + verse, text, formatted: formattedKJV[key] ?? text });
  }
  const refStr = refToString(ref);
  if (pairs.length > 0) {
    let combined = pairs[0].text;
    for (let i = 1; i < pairs.length; i++) {
      const gap = pairs[i].v - pairs[i - 1].v;
      combined += gap === 1 ? " " : " \u2026 ";
      combined += pairs[i].text;
    }
    const numbered = pairs.length > 1;
    const formattedText = pairs.map((p) => `${numbered ? `[${Math.floor(p.v / 1e3)}:${p.v % 1e3}] ` : ""}${p.formatted}`).join(" ");
    return {
      reference: refStr,
      text: combined,
      formattedText,
      version: ref.book === "1 Enoch" ? supplementUsed ? "1 Enoch \xB7 Charles 1917 supplement" : "1 Enoch \xB7 vault text" : "KJV",
      source: "local"
    };
  }
  const lxxFallback = lookupSwete(ref);
  if (!lxxFallback.text.includes("not found") && !lxxFallback.text.includes("not in LXX data")) {
    return {
      reference: refStr,
      text: `[English translation unavailable offline. Displaying Greek LXX:] ${lxxFallback.text}`,
      version: "LXX",
      source: "local"
    };
  }
  return {
    reference: refStr,
    text: `[${refStr} \u2014 not in offline data. Connect to internet for full access.]`,
    version: "KJV",
    source: "local"
  };
}
async function bibleApi(query, apiId, timeoutMs) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(`https://bible-api.com/${encodeURIComponent(query)}?translation=${apiId}`, { signal: ctrl.signal });
    if (!res.ok)
      return null;
    const data = await res.json();
    if (!Array.isArray(data?.verses) || !data.verses.length)
      return null;
    return data.verses.map((v) => ({ verse: Number(v.verse), text: String(v.text).replace(/\s+/g, " ").trim() }));
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function fetchAPI(ref, version, timeoutMs) {
  const apiId = translationInfo(version)?.api;
  if (!apiId)
    return null;
  const verses = await bibleApi(refToString(ref), apiId, timeoutMs);
  if (!verses)
    return null;
  return { reference: refToString(ref), text: verses.map((v) => v.text).join(" "), version, source: "api" };
}
var CHAPTERS = /* @__PURE__ */ new Map();
async function getOnlineChapter(book, chapter, version) {
  const apiId = translationInfo(version)?.api;
  if (!apiId)
    return null;
  const key = `${version}|${book} ${chapter}`;
  const hit = CHAPTERS.get(key);
  if (hit)
    return hit;
  const verses = await bibleApi(`${book} ${chapter}`, apiId, 8e3);
  if (!verses)
    return null;
  const map = new Map(verses.map((v) => [v.verse, v.text]));
  CHAPTERS.set(key, map);
  return map;
}
function clearScriptureCache() {
  CACHE.clear();
  CHAPTERS.clear();
}
async function getScripture(ref, settings) {
  await ensureKJVData();
  if (ref.book === "1 Enoch")
    await ensureData("enoch-charles.json", (data) => {
      enochSupplement = data;
    });
  if (settings.primaryTranslation === "LXX" || !kjvData[`${ref.book} ${ref.chapter}:${ref.verseStart}`] && ref.book !== "1 Enoch") {
    await ensureVersificationData();
    await ensureData("swete-lxx.json", setSweteData);
  }
  const ver = settings.primaryTranslation;
  const refStr = refToString(ref);
  const cached = fromCache(refStr, ver);
  if (cached)
    return cached;
  if (ver === "KJV" || ver === "LXX") {
    const r = lookupLocal(ref, ver);
    if (!r.text.startsWith("["))
      toCache(r, ver);
    return r;
  }
  const api = await fetchAPI(ref, ver, 4e3);
  if (api) {
    toCache(api, ver);
    return api;
  }
  const why = translationInfo(ver)?.note ? `${ver} couldn't load this verse (${translationInfo(ver).note} only, or offline)` : `${ver} couldn't load (offline or busy)`;
  if (!settings.offlineFallback)
    return { reference: refStr, text: `[${why}. Showing the KJV instead is turned off in settings.]`, version: ver, source: "api", offline: true };
  const fallback = lookupLocal(ref);
  return { ...fallback, offline: true, requested: ver };
}

// src/vaultIndex.ts
var _opacity = 88;
var _textColor = "auto";
function setVaultHighlightSettings(opacity, textColor) {
  _opacity = Math.max(0, Math.min(100, opacity));
  _textColor = textColor;
}
function getVaultHighlightTextColor() {
  if (_textColor === "light")
    return "#f0f0f0";
  if (_textColor === "dark")
    return "#1a1a1a";
  const isDark = typeof document !== "undefined" && document.body.classList.contains("theme-dark");
  return isDark ? "#1a1a1a" : "#1a1a1a";
}
var VAULT_PALETTE = [
  "#FF9269",
  // warm coral
  "#FFAF75",
  // peach
  "#FFCC85",
  // golden amber
  "#FFF8A8",
  // soft lemon
  "#CFEF96",
  // lime green
  "#ADE199",
  // sage
  "#90D59C",
  // mint
  "#8ED9D3",
  // aqua
  "#8CD2FE",
  // sky blue
  "#81A4E8",
  // cornflower
  "#8282D0",
  // periwinkle
  "#9E80C9",
  // lavender
  "#BC89C8",
  // orchid
  "#F392C1",
  // pink
  "#FF8590"
  // rose
];
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
function notePathToColor(path) {
  let h = 5381;
  for (let i = 0; i < path.length; i++) {
    h = (h << 5) + h + path.charCodeAt(i) & 2147483647;
  }
  return VAULT_PALETTE[(h >>> 0) % VAULT_PALETTE.length];
}
function buildVerseHighlightStyle(notePaths) {
  if (!notePaths.length) {
    return { boxShadow: "none", background: "transparent", paddingLeft: "0" };
  }
  const colors = notePaths.slice(0, 5).map((p) => notePathToColor(p));
  const alpha = _opacity / 100;
  let background;
  if (colors.length === 1) {
    background = hexToRgba(colors[0], alpha);
  } else {
    const stops = colors.map((c, i) => {
      const pct = Math.round(i / (colors.length - 1) * 100);
      return `${hexToRgba(c, alpha)} ${pct}%`;
    });
    background = `linear-gradient(to right, ${stops.join(", ")})`;
  }
  return {
    boxShadow: "none",
    background,
    paddingLeft: "0"
  };
}
var _index = /* @__PURE__ */ new Map();
var _isReady = false;
var _isScanning = false;
var _fileCache = /* @__PURE__ */ new Map();
var _fileStats = /* @__PURE__ */ new Map();
var cachePath = "";
var cacheVault = null;
var saveTimer = null;
var fileJobs = /* @__PURE__ */ new Map();
function stopVaultIndex() {
  if (saveTimer)
    clearTimeout(saveTimer);
  saveTimer = null;
  cacheVault = null;
  _readyCbs.splice(0);
}
async function saveCache() {
  if (!cacheVault || !cachePath)
    return;
  const files = {};
  for (const [path, stat] of _fileStats) {
    const contexts = [];
    const lookup = /* @__PURE__ */ new Map();
    const entries = (_fileCache.get(path) ?? []).map((key) => {
      const context = _index.get(key)?.find((n) => n.filePath === path)?.context ?? "";
      let id = lookup.get(context);
      if (id === void 0) {
        id = contexts.length;
        contexts.push(context);
        lookup.set(context, id);
      }
      return [key, id];
    });
    files[path] = { ...stat, contexts, entries };
  }
  try {
    await cacheVault.adapter.write(cachePath, JSON.stringify({ version: 5, files }));
  } catch (error) {
    console.warn("Hyperbible: could not persist vault index", error);
  }
}
function scheduleCacheSave() {
  if (!cacheVault)
    return;
  if (saveTimer)
    clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    void saveCache();
  }, 3e3);
}
var _fileByVerseSet = /* @__PURE__ */ new Map();
var _readyCbs = [];
function isVaultIndexReady() {
  return _isReady;
}
function isVaultIndexScanning() {
  return _isScanning;
}
function getVaultIndex() {
  return _index;
}
function onVaultIndexReady(cb) {
  if (_isReady) {
    cb();
    return;
  }
  _readyCbs.push(cb);
}
function getNotesForVerse(verseKey, excludePath) {
  const all = _index.get(verseKey) ?? [];
  return excludePath ? all.filter((n) => n.filePath !== excludePath) : all;
}
function getNotePathsForVerse(verseKey, excludePath) {
  return getNotesForVerse(verseKey, excludePath).map((n) => n.filePath);
}
function addVerseNote(verseKey, note) {
  let fileSet = _fileByVerseSet.get(verseKey);
  if (!fileSet) {
    fileSet = /* @__PURE__ */ new Set();
    _fileByVerseSet.set(verseKey, fileSet);
  }
  if (!fileSet.has(note.filePath)) {
    fileSet.add(note.filePath);
    const existing = _index.get(verseKey);
    if (existing) {
      existing.push(note);
    } else {
      _index.set(verseKey, [note]);
    }
  }
}
function removeFileFromIndex(filePath) {
  const keys = _fileCache.get(filePath) ?? [];
  for (const key of keys) {
    const arr = _index.get(key);
    if (!arr)
      continue;
    const filtered = arr.filter((n) => n.filePath !== filePath);
    if (filtered.length) {
      _index.set(key, filtered);
    } else {
      _index.delete(key);
      _fileByVerseSet.delete(key);
    }
    const s = _fileByVerseSet.get(key);
    if (s)
      s.delete(filePath);
  }
  _fileCache.delete(filePath);
  _fileStats.delete(filePath);
}
function extractContext(content, start, end) {
  const padBefore = 30;
  const padAfter = 40;
  const s = Math.max(0, start - padBefore);
  const e = Math.min(content.length, end + padAfter);
  let snippet = content.slice(s, e).replace(/\s+/g, " ").trim();
  if (s > 0)
    snippet = "\u2026" + snippet;
  if (e < content.length)
    snippet = snippet + "\u2026";
  return snippet;
}
async function indexFile(vault, file, exclusions) {
  if (exclusions.some((f) => file.path.startsWith(f.replace(/\/?$/, "/")))) {
    removeFileFromIndex(file.path);
    return;
  }
  const old = _fileStats.get(file.path);
  if (old?.mtime === file.stat.mtime && old.size === file.stat.size)
    return;
  const stat = { mtime: file.stat.mtime, size: file.stat.size };
  try {
    const content = await vault.cachedRead(file);
    const refs = parseScriptureRefs(content);
    const seen = /* @__PURE__ */ new Set();
    const newKeys = [];
    const noteMap = /* @__PURE__ */ new Map();
    for (const ref of refs) {
      if (ref.chapterOnly)
        continue;
      const ctx = extractContext(content, ref.start, ref.end);
      for (const { chapter, verse } of expandRef(ref)) {
        const key = `${ref.book} ${chapter}:${verse}`;
        if (!seen.has(key)) {
          seen.add(key);
          newKeys.push(key);
          noteMap.set(key, { filePath: file.path, context: ctx });
        }
      }
    }
    if (vault.getAbstractFileByPath(file.path) !== file)
      return;
    removeFileFromIndex(file.path);
    _fileCache.set(file.path, newKeys);
    _fileStats.set(file.path, stat);
    for (const key of newKeys)
      addVerseNote(key, noteMap.get(key));
  } catch {
  }
}
var CHUNK_SIZE = 4;
async function buildVaultIndex(vault, exclusions = [], onProgress, pluginDir = "", cancelled = () => false, useCache = true, cacheIdentity = "") {
  _index = /* @__PURE__ */ new Map();
  _isReady = false;
  _isScanning = true;
  _fileCache.clear();
  _fileStats.clear();
  _fileByVerseSet.clear();
  cacheVault = vault;
  cachePath = pluginDir ? `${pluginDir}/vault-index-cache${cacheIdentity ? `-${cacheIdentity}` : ""}.json` : "";
  if (cachePath && useCache) {
    try {
      let raw;
      try {
        raw = await vault.adapter.read(cachePath);
      } catch {
        raw = await vault.adapter.read(`${pluginDir}/vault-index-cache.json`);
      }
      const cached = JSON.parse(raw);
      if (cached.version === 5)
        for (const [path, record] of Object.entries(cached.files)) {
          const file = vault.getAbstractFileByPath(path);
          if (!(file instanceof TFile) || exclusions.some((f) => path.startsWith(f.replace(/\/?$/, "/"))))
            continue;
          if (file.stat.mtime !== record.mtime || file.stat.size !== record.size)
            continue;
          _fileStats.set(path, { mtime: record.mtime, size: record.size });
          _fileCache.set(path, record.entries.map((e) => e[0]));
          for (const [key, context] of record.entries)
            addVerseNote(key, {
              filePath: path,
              context: typeof context === "number" ? record.contexts[context] : context
            });
        }
    } catch {
    }
  }
  const allFiles = vault.getMarkdownFiles();
  const total = allFiles.length;
  const files = allFiles.filter((file) => {
    if (exclusions.some((f) => file.path.startsWith(f.replace(/\/?$/, "/"))))
      return false;
    const stat = _fileStats.get(file.path);
    return !stat || stat.mtime !== file.stat.mtime || stat.size !== file.stat.size;
  });
  const reused = total - files.length;
  for (let i = 0; i < files.length; i += CHUNK_SIZE) {
    if (cancelled()) {
      _isScanning = false;
      return _index;
    }
    const chunk = files.slice(i, i + CHUNK_SIZE);
    await Promise.all(chunk.map((f) => updateVaultIndexForFile(vault, f, exclusions)));
    onProgress?.(Math.min(reused + i + CHUNK_SIZE, total), total);
    await new Promise((res) => setTimeout(res, 0));
  }
  if (saveTimer)
    clearTimeout(saveTimer);
  saveTimer = null;
  if (!cancelled() && cachePath)
    await saveCache();
  _isScanning = false;
  _isReady = true;
  const cbs = _readyCbs.splice(0);
  for (const cb of cbs)
    cb();
  console.debug(
    `Hyperbible: vault index ready \u2014 ${_index.size} unique verses cited across ${total} notes`
  );
  return _index;
}
async function updateVaultIndexForFile(vault, file, exclusions = []) {
  const prior = fileJobs.get(file.path) ?? Promise.resolve();
  const task = prior.catch(() => {
  }).then(() => indexFile(vault, file, exclusions));
  fileJobs.set(file.path, task);
  await task;
  if (fileJobs.get(file.path) === task)
    fileJobs.delete(file.path);
  if (!_isScanning)
    scheduleCacheSave();
}
function removeVaultIndexFile(filePath) {
  removeFileFromIndex(filePath);
  scheduleCacheSave();
}

// src/verseOfTheDay.ts
var VOTD_POOL = [
  // January — New Beginnings
  { book: "Genesis", chapter: 1, verse: 1, tag: "Creation" },
  { book: "John", chapter: 1, verse: 1, tag: "The Word" },
  { book: "Isaiah", chapter: 43, verse: 19, tag: "Renewal" },
  { book: "Lamentations", chapter: 3, verse: 23, tag: "Mercy" },
  { book: "Romans", chapter: 12, verse: 2, tag: "Transform" },
  { book: "Philippians", chapter: 4, verse: 13, tag: "Strength" },
  { book: "Jeremiah", chapter: 29, verse: 11, tag: "Hope" },
  { book: "Proverbs", chapter: 3, verse: 5, tag: "Trust" },
  { book: "Psalm", chapter: 23, verse: 1, tag: "Shepherd" },
  { book: "Matthew", chapter: 11, verse: 28, tag: "Rest" },
  // Faith & Trust
  { book: "Hebrews", chapter: 11, verse: 1, tag: "Faith" },
  { book: "Romans", chapter: 1, verse: 17, tag: "Righteousness" },
  { book: "Galatians", chapter: 2, verse: 20, tag: "Life in Christ" },
  { book: "Isaiah", chapter: 40, verse: 31, tag: "Renewal" },
  { book: "Proverbs", chapter: 3, verse: 6, tag: "Guidance" },
  { book: "2 Corinthians", chapter: 5, verse: 7, tag: "Faith" },
  { book: "James", chapter: 1, verse: 3, tag: "Perseverance" },
  { book: "Romans", chapter: 8, verse: 28, tag: "Providence" },
  { book: "Matthew", chapter: 17, verse: 20, tag: "Faith" },
  { book: "Mark", chapter: 9, verse: 23, tag: "Belief" },
  // Love & Grace
  { book: "John", chapter: 3, verse: 16, tag: "Grace" },
  { book: "Romans", chapter: 5, verse: 8, tag: "Love" },
  { book: "1 John", chapter: 4, verse: 8, tag: "God is Love" },
  { book: "1 Corinthians", chapter: 13, verse: 4, tag: "Love" },
  { book: "Ephesians", chapter: 2, verse: 8, tag: "Grace" },
  { book: "John", chapter: 15, verse: 13, tag: "Sacrifice" },
  { book: "1 John", chapter: 4, verse: 19, tag: "Love" },
  { book: "Romans", chapter: 8, verse: 38, tag: "Love" },
  { book: "Zephaniah", chapter: 3, verse: 17, tag: "Delight" },
  { book: "Psalm", chapter: 136, verse: 1, tag: "Steadfast Love" },
  // Salvation & Redemption
  { book: "Romans", chapter: 3, verse: 23, tag: "Sin" },
  { book: "Romans", chapter: 6, verse: 23, tag: "Gift" },
  { book: "Acts", chapter: 4, verse: 12, tag: "Salvation" },
  { book: "John", chapter: 14, verse: 6, tag: "The Way" },
  { book: "Isaiah", chapter: 53, verse: 5, tag: "Atonement" },
  { book: "Titus", chapter: 3, verse: 5, tag: "Mercy" },
  { book: "1 Timothy", chapter: 1, verse: 15, tag: "Sinners" },
  { book: "Luke", chapter: 19, verse: 10, tag: "Lost & Found" },
  { book: "2 Corinthians", chapter: 5, verse: 21, tag: "Imputation" },
  { book: "Colossians", chapter: 1, verse: 14, tag: "Redemption" },
  // Prayer & Worship
  { book: "Philippians", chapter: 4, verse: 6, tag: "Prayer" },
  { book: "1 Thessalonians", chapter: 5, verse: 17, tag: "Prayer" },
  { book: "Psalm", chapter: 100, verse: 4, tag: "Worship" },
  { book: "Matthew", chapter: 6, verse: 9, tag: "Lord's Prayer" },
  { book: "James", chapter: 5, verse: 16, tag: "Prayer" },
  { book: "Psalm", chapter: 46, verse: 10, tag: "Stillness" },
  { book: "Psalm", chapter: 19, verse: 14, tag: "Meditation" },
  { book: "Daniel", chapter: 6, verse: 10, tag: "Prayer" },
  { book: "Romans", chapter: 8, verse: 26, tag: "Spirit" },
  { book: "1 John", chapter: 5, verse: 14, tag: "Prayer" },
  // Wisdom & Knowledge
  { book: "Proverbs", chapter: 1, verse: 7, tag: "Wisdom" },
  { book: "Proverbs", chapter: 9, verse: 10, tag: "Wisdom" },
  { book: "James", chapter: 1, verse: 5, tag: "Wisdom" },
  { book: "Colossians", chapter: 2, verse: 3, tag: "Hidden Wisdom" },
  { book: "Isaiah", chapter: 55, verse: 9, tag: "God's Thoughts" },
  { book: "Proverbs", chapter: 4, verse: 7, tag: "Wisdom" },
  { book: "Ecclesiastes", chapter: 12, verse: 13, tag: "Fear of God" },
  { book: "Romans", chapter: 11, verse: 33, tag: "Unsearchable" },
  { book: "1 Corinthians", chapter: 1, verse: 25, tag: "Foolishness" },
  { book: "Psalm", chapter: 119, verse: 105, tag: "Word as Light" },
  // Courage & Strength
  { book: "Joshua", chapter: 1, verse: 9, tag: "Courage" },
  { book: "Isaiah", chapter: 41, verse: 10, tag: "Strength" },
  { book: "2 Timothy", chapter: 1, verse: 7, tag: "Power" },
  { book: "Deuteronomy", chapter: 31, verse: 6, tag: "Courage" },
  { book: "Psalm", chapter: 27, verse: 1, tag: "Courage" },
  { book: "Romans", chapter: 8, verse: 31, tag: "God For Us" },
  { book: "Ephesians", chapter: 6, verse: 11, tag: "Armor of God" },
  { book: "1 Corinthians", chapter: 16, verse: 13, tag: "Stand Firm" },
  { book: "Habakkuk", chapter: 3, verse: 19, tag: "Deer's Feet" },
  { book: "Nehemiah", chapter: 8, verse: 10, tag: "Joy" },
  // Peace & Rest
  { book: "John", chapter: 14, verse: 27, tag: "Peace" },
  { book: "Philippians", chapter: 4, verse: 7, tag: "Peace" },
  { book: "Isaiah", chapter: 26, verse: 3, tag: "Perfect Peace" },
  { book: "Psalm", chapter: 4, verse: 8, tag: "Rest" },
  { book: "Matthew", chapter: 11, verse: 29, tag: "Rest" },
  { book: "Numbers", chapter: 6, verse: 26, tag: "Peace" },
  { book: "Colossians", chapter: 3, verse: 15, tag: "Peace" },
  { book: "Romans", chapter: 15, verse: 13, tag: "Hope & Peace" },
  { book: "2 Thessalonians", chapter: 3, verse: 16, tag: "Peace" },
  { book: "Psalm", chapter: 29, verse: 11, tag: "Strength" },
  // Obedience & Holiness
  { book: "John", chapter: 14, verse: 15, tag: "Obedience" },
  { book: "1 Peter", chapter: 1, verse: 16, tag: "Holiness" },
  { book: "Micah", chapter: 6, verse: 8, tag: "Justice" },
  { book: "Deuteronomy", chapter: 6, verse: 5, tag: "Love God" },
  { book: "Matthew", chapter: 22, verse: 37, tag: "Greatest Cmd" },
  { book: "Romans", chapter: 12, verse: 1, tag: "Living Sacrifice" },
  { book: "1 John", chapter: 2, verse: 6, tag: "Walk as Jesus" },
  { book: "Psalm", chapter: 119, verse: 9, tag: "Purity" },
  { book: "Galatians", chapter: 5, verse: 22, tag: "Fruit of Spirit" },
  { book: "2 Chronicles", chapter: 7, verse: 14, tag: "Humility" },
  // Scripture & Word
  { book: "2 Timothy", chapter: 3, verse: 16, tag: "Scripture" },
  { book: "Hebrews", chapter: 4, verse: 12, tag: "Living Word" },
  { book: "Psalm", chapter: 119, verse: 11, tag: "Word in Heart" },
  { book: "Isaiah", chapter: 55, verse: 11, tag: "Word Accomplishes" },
  { book: "Matthew", chapter: 24, verse: 35, tag: "Eternal Word" },
  { book: "Deuteronomy", chapter: 8, verse: 3, tag: "Bread of Life" },
  { book: "John", chapter: 17, verse: 17, tag: "Truth" },
  { book: "Romans", chapter: 10, verse: 17, tag: "Faith from Hearing" },
  { book: "Colossians", chapter: 3, verse: 16, tag: "Word Richly" },
  { book: "1 Peter", chapter: 2, verse: 2, tag: "Milk of Word" },
  // Community & Church
  { book: "Acts", chapter: 2, verse: 42, tag: "Early Church" },
  { book: "Hebrews", chapter: 10, verse: 25, tag: "Fellowship" },
  { book: "Matthew", chapter: 18, verse: 20, tag: "Gathered" },
  { book: "Galatians", chapter: 6, verse: 2, tag: "Bear Burdens" },
  { book: "Romans", chapter: 12, verse: 5, tag: "One Body" },
  { book: "1 Corinthians", chapter: 12, verse: 12, tag: "Body of Christ" },
  { book: "Colossians", chapter: 3, verse: 13, tag: "Forgiveness" },
  { book: "Ephesians", chapter: 4, verse: 3, tag: "Unity" },
  { book: "John", chapter: 13, verse: 35, tag: "Love One Another" },
  { book: "Acts", chapter: 1, verse: 8, tag: "Witnesses" },
  // Mission & Work
  { book: "Matthew", chapter: 28, verse: 19, tag: "Commission" },
  { book: "Romans", chapter: 10, verse: 15, tag: "Beautiful Feet" },
  { book: "Isaiah", chapter: 6, verse: 8, tag: "Send Me" },
  { book: "2 Corinthians", chapter: 5, verse: 20, tag: "Ambassadors" },
  { book: "Colossians", chapter: 3, verse: 17, tag: "All for God" },
  { book: "1 Corinthians", chapter: 10, verse: 31, tag: "Glory of God" },
  { book: "Proverbs", chapter: 16, verse: 3, tag: "Commit Work" },
  { book: "Ephesians", chapter: 2, verse: 10, tag: "Good Works" },
  { book: "John", chapter: 15, verse: 5, tag: "Fruit" },
  { book: "Mark", chapter: 16, verse: 15, tag: "Gospel" },
  // Humility & Service
  { book: "Philippians", chapter: 2, verse: 3, tag: "Humility" },
  { book: "Matthew", chapter: 20, verse: 28, tag: "Servant" },
  { book: "James", chapter: 4, verse: 10, tag: "Humility" },
  { book: "Proverbs", chapter: 11, verse: 2, tag: "Humility" },
  { book: "1 Peter", chapter: 5, verse: 5, tag: "Humility" },
  { book: "Mark", chapter: 10, verse: 45, tag: "Servant" },
  { book: "Luke", chapter: 6, verse: 38, tag: "Give" },
  { book: "Proverbs", chapter: 19, verse: 17, tag: "Generosity" },
  { book: "Acts", chapter: 20, verse: 35, tag: "Giving" },
  { book: "2 Corinthians", chapter: 9, verse: 7, tag: "Cheerful Giver" },
  // Suffering & Comfort
  { book: "Romans", chapter: 8, verse: 18, tag: "Glory Ahead" },
  { book: "2 Corinthians", chapter: 1, verse: 3, tag: "Comfort" },
  { book: "James", chapter: 1, verse: 2, tag: "Trials" },
  { book: "1 Peter", chapter: 4, verse: 13, tag: "Sharing Suffering" },
  { book: "Psalm", chapter: 34, verse: 18, tag: "Broken-hearted" },
  { book: "John", chapter: 16, verse: 33, tag: "Overcomer" },
  { book: "Revelation", chapter: 21, verse: 4, tag: "No More Tears" },
  { book: "Psalm", chapter: 30, verse: 5, tag: "Joy Comes" },
  { book: "Romans", chapter: 8, verse: 17, tag: "Co-heirs" },
  { book: "Job", chapter: 23, verse: 10, tag: "Refined" },
  // Forgiveness
  { book: "1 John", chapter: 1, verse: 9, tag: "Confession" },
  { book: "Isaiah", chapter: 1, verse: 18, tag: "Forgiveness" },
  { book: "Psalm", chapter: 103, verse: 12, tag: "Removed" },
  { book: "Micah", chapter: 7, verse: 19, tag: "Cast Into Sea" },
  { book: "Matthew", chapter: 6, verse: 14, tag: "Forgive Others" },
  { book: "Ephesians", chapter: 4, verse: 32, tag: "Forgiveness" },
  { book: "Hebrews", chapter: 8, verse: 12, tag: "Forgotten" },
  { book: "Luke", chapter: 23, verse: 34, tag: "Father Forgive" },
  { book: "2 Corinthians", chapter: 5, verse: 17, tag: "New Creation" },
  { book: "Romans", chapter: 8, verse: 1, tag: "No Condemnation" },
  // Identity in Christ
  { book: "John", chapter: 1, verse: 12, tag: "Children of God" },
  { book: "1 Peter", chapter: 2, verse: 9, tag: "Chosen" },
  { book: "Ephesians", chapter: 1, verse: 4, tag: "Chosen" },
  { book: "Psalm", chapter: 139, verse: 14, tag: "Fearfully Made" },
  { book: "Galatians", chapter: 3, verse: 28, tag: "One in Christ" },
  { book: "Colossians", chapter: 3, verse: 3, tag: "Hidden with Christ" },
  { book: "Romans", chapter: 8, verse: 15, tag: "Adoption" },
  { book: "1 John", chapter: 3, verse: 1, tag: "Lavished Love" },
  { book: "Ephesians", chapter: 2, verse: 19, tag: "Fellow Citizens" },
  { book: "Psalm", chapter: 8, verse: 4, tag: "Crowned" },
  // The Holy Spirit
  { book: "John", chapter: 14, verse: 16, tag: "Helper" },
  { book: "Acts", chapter: 2, verse: 4, tag: "Pentecost" },
  { book: "Romans", chapter: 8, verse: 9, tag: "Spirit Dwells" },
  { book: "1 Corinthians", chapter: 6, verse: 19, tag: "Temple" },
  { book: "John", chapter: 16, verse: 13, tag: "Spirit of Truth" },
  { book: "Ezekiel", chapter: 36, verse: 27, tag: "New Spirit" },
  { book: "Galatians", chapter: 5, verse: 25, tag: "Keep in Step" },
  { book: "Romans", chapter: 8, verse: 14, tag: "Led by Spirit" },
  { book: "Ephesians", chapter: 5, verse: 18, tag: "Be Filled" },
  { book: "Zechariah", chapter: 4, verse: 6, tag: "Not by Power" },
  // Hope & Eternity
  { book: "Romans", chapter: 8, verse: 24, tag: "Hope" },
  { book: "1 Corinthians", chapter: 15, verse: 55, tag: "Resurrection" },
  { book: "John", chapter: 11, verse: 25, tag: "Resurrection" },
  { book: "Revelation", chapter: 22, verse: 20, tag: "Come Lord Jesus" },
  { book: "John", chapter: 14, verse: 3, tag: "Prepared Place" },
  { book: "Philippians", chapter: 3, verse: 20, tag: "Citizenship" },
  { book: "Titus", chapter: 2, verse: 13, tag: "Blessed Hope" },
  { book: "1 Thessalonians", chapter: 4, verse: 16, tag: "Resurrection" },
  { book: "Hebrews", chapter: 11, verse: 16, tag: "Heavenly City" },
  { book: "Revelation", chapter: 3, verse: 20, tag: "Invitation" },
  // Patience & Perseverance
  { book: "James", chapter: 1, verse: 12, tag: "Crown of Life" },
  { book: "Galatians", chapter: 6, verse: 9, tag: "Don't Give Up" },
  { book: "Hebrews", chapter: 12, verse: 1, tag: "Run the Race" },
  { book: "Romans", chapter: 5, verse: 3, tag: "Suffering\u2192Hope" },
  { book: "Psalm", chapter: 40, verse: 1, tag: "Wait" },
  { book: "Isaiah", chapter: 40, verse: 29, tag: "Strength to Weary" },
  { book: "2 Corinthians", chapter: 4, verse: 17, tag: "Light Momentary" },
  { book: "James", chapter: 5, verse: 8, tag: "Be Patient" },
  { book: "Revelation", chapter: 14, verse: 12, tag: "Endurance" },
  { book: "Psalm", chapter: 37, verse: 7, tag: "Rest in Lord" },
  // Old Testament — Torah
  { book: "Genesis", chapter: 12, verse: 2, tag: "Abraham's Call" },
  { book: "Exodus", chapter: 14, verse: 14, tag: "God Fights" },
  { book: "Leviticus", chapter: 19, verse: 18, tag: "Love Neighbor" },
  { book: "Numbers", chapter: 23, verse: 19, tag: "God Never Lies" },
  { book: "Deuteronomy", chapter: 7, verse: 9, tag: "Faithful God" },
  { book: "Genesis", chapter: 50, verse: 20, tag: "Intended for Good" },
  { book: "Exodus", chapter: 20, verse: 3, tag: "No Other Gods" },
  { book: "Leviticus", chapter: 11, verse: 44, tag: "Be Holy" },
  { book: "Numbers", chapter: 14, verse: 18, tag: "Slow to Anger" },
  { book: "Deuteronomy", chapter: 30, verse: 14, tag: "Word is Near" },
  // Old Testament — Wisdom
  { book: "Psalm", chapter: 1, verse: 1, tag: "Blessed Man" },
  { book: "Psalm", chapter: 22, verse: 1, tag: "My God My God" },
  { book: "Psalm", chapter: 51, verse: 10, tag: "Clean Heart" },
  { book: "Psalm", chapter: 91, verse: 1, tag: "Shelter" },
  { book: "Psalm", chapter: 121, verse: 1, tag: "Where Help Comes" },
  { book: "Proverbs", chapter: 31, verse: 30, tag: "Fearing Woman" },
  { book: "Proverbs", chapter: 22, verse: 6, tag: "Train a Child" },
  { book: "Ecclesiastes", chapter: 3, verse: 1, tag: "A Season" },
  { book: "Song of Solomon", chapter: 8, verse: 7, tag: "Love" },
  { book: "Job", chapter: 19, verse: 25, tag: "My Redeemer Lives" },
  // Old Testament — Prophets
  { book: "Isaiah", chapter: 9, verse: 6, tag: "Prince of Peace" },
  { book: "Isaiah", chapter: 53, verse: 3, tag: "Man of Sorrows" },
  { book: "Jeremiah", chapter: 31, verse: 33, tag: "New Covenant" },
  { book: "Ezekiel", chapter: 37, verse: 3, tag: "Dry Bones" },
  { book: "Daniel", chapter: 3, verse: 17, tag: "God Can Save" },
  { book: "Hosea", chapter: 6, verse: 6, tag: "Mercy Not Sacrifice" },
  { book: "Joel", chapter: 2, verse: 28, tag: "Spirit Poured" },
  { book: "Amos", chapter: 5, verse: 24, tag: "Justice" },
  { book: "Micah", chapter: 5, verse: 2, tag: "Bethlehem" },
  { book: "Malachi", chapter: 3, verse: 6, tag: "I Don't Change" },
  // Gospels
  { book: "Matthew", chapter: 5, verse: 3, tag: "Beatitudes" },
  { book: "Matthew", chapter: 6, verse: 33, tag: "Seek First" },
  { book: "Luke", chapter: 1, verse: 37, tag: "Nothing Impossible" },
  { book: "Luke", chapter: 15, verse: 20, tag: "Prodigal Son" },
  { book: "Mark", chapter: 1, verse: 15, tag: "Kingdom" },
  { book: "John", chapter: 8, verse: 32, tag: "Truth Frees" },
  { book: "John", chapter: 10, verse: 10, tag: "Abundant Life" },
  { book: "John", chapter: 11, verse: 35, tag: "Jesus Wept" },
  { book: "John", chapter: 20, verse: 31, tag: "Believe" },
  { book: "Luke", chapter: 2, verse: 11, tag: "Savior Born" },
  // Acts & Epistles
  { book: "Acts", chapter: 4, verse: 31, tag: "Filled" },
  { book: "Romans", chapter: 8, verse: 37, tag: "Conquerors" },
  { book: "1 Corinthians", chapter: 1, verse: 18, tag: "Cross" },
  { book: "2 Corinthians", chapter: 12, verse: 9, tag: "Weakness" },
  { book: "Ephesians", chapter: 3, verse: 20, tag: "Beyond Asking" },
  { book: "Philippians", chapter: 1, verse: 6, tag: "Good Work" },
  { book: "1 Peter", chapter: 3, verse: 15, tag: "Give Answer" },
  { book: "2 Peter", chapter: 3, verse: 9, tag: "Patient" },
  { book: "Jude", chapter: 1, verse: 20, tag: "Build Yourself" },
  { book: "Revelation", chapter: 1, verse: 8, tag: "Alpha Omega" },
  // Final — Doxologies & Benedictions
  { book: "Jude", chapter: 1, verse: 24, tag: "Doxology" },
  { book: "Romans", chapter: 11, verse: 36, tag: "Doxology" },
  { book: "Ephesians", chapter: 3, verse: 21, tag: "Glory" },
  { book: "1 Timothy", chapter: 1, verse: 17, tag: "King Eternal" },
  { book: "Psalm", chapter: 150, verse: 6, tag: "Praise" },
  { book: "Revelation", chapter: 22, verse: 13, tag: "Alpha Omega" },
  { book: "Psalm", chapter: 115, verse: 1, tag: "Not to Us" },
  { book: "Numbers", chapter: 6, verse: 24, tag: "Benediction" },
  { book: "Romans", chapter: 16, verse: 27, tag: "Doxology" },
  { book: "2 Corinthians", chapter: 13, verse: 14, tag: "Benediction" }
];
function dayOfYear(d) {
  const start = new Date(d.getFullYear(), 0, 0);
  const diff = d.getTime() - start.getTime();
  return Math.floor(diff / 864e5);
}
function getVerseOfTheDay(algorithm = "deterministic", today = new Date()) {
  let n = dayOfYear(today) + today.getFullYear() * 366;
  if (algorithm === "random") {
    let salt = 0;
    try {
      const key = "scripture-scribe-votd-salt";
      salt = Number(localStorage.getItem(key)) || Math.floor(Math.random() * 1e9) + 1;
      localStorage.setItem(key, String(salt));
    } catch {
      salt = 7919;
    }
    n = Math.imul(n ^ salt, 2654435761) >>> 0;
  }
  return VOTD_POOL[n % VOTD_POOL.length];
}
var VOTD_ENTRIES = VOTD_POOL;
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  BIBLE_BOOKS_NAMES,
  DEFAULT_SETTINGS,
  EXTERNAL_TRANSLATIONS,
  NT_BOOKS,
  OT_BOOKS,
  TFile,
  TRANSLATIONS,
  VERSION_CODES,
  VOTD_ENTRIES,
  buildVaultIndex,
  buildVerseHighlightStyle,
  clearActiveInterlinear,
  clearDataLoader,
  clearScriptureCache,
  configureDataLoader,
  continuesAcrossBlank,
  ensureData,
  ensureKJVData,
  ensureVersificationData,
  expandMorphCode,
  expandRef,
  fetchInterlinear,
  fetchStrongsDefinition,
  getActiveInterlinear,
  getDetailedMorph,
  getFormattedKJV,
  getGreekData,
  getHebrewData,
  getKJVData,
  getLXXData,
  getNotePathsForVerse,
  getNotesForVerse,
  getOnlineChapter,
  getScripture,
  getVaultHighlightTextColor,
  getVaultIndex,
  getVerseOfTheDay,
  initLazyLoader,
  isVaultIndexReady,
  isVaultIndexScanning,
  mapToHebrew,
  mapToSwete,
  maskMarkdown,
  notePathToColor,
  onVaultIndexReady,
  parseBlockRun,
  parseScriptureRefs,
  previewRef,
  refToString,
  refToUrlParam,
  removeVaultIndexFile,
  setActiveInterlinear,
  setGreekData,
  setHebrewData,
  setKJVData,
  setLSJData,
  setLXXData,
  setLXXDefsData,
  setMorphData,
  setStrongsData,
  setSweteData,
  setVaultHighlightSettings,
  setVersificationData,
  sourceLabel,
  startsWithVerseMarker,
  stopVaultIndex,
  translationInfo,
  updateVaultIndexForFile,
  verseCount
});
