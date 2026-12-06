/**
 * wordBridge.ts — finds the word in the other language that stands for the same word in a verse,
 * so the selected interlinear card follows when the reader switches between Hebrew and Greek.
 *
 * There is no word-by-word alignment between the Hebrew text and the Septuagint, so three clues
 * are weighed, strongest first:
 *   1. The lexicon link. Abbott-Smith's entry for a Septuagint word names the Hebrew it translates:
 *      μετανοέω "[in LXX for נָחַם ni., 1Ki.15:29…]", λέγω "chiefly for אמר". The Hebrew word's
 *      root (its Strong's lemma, vowel points removed) is looked for in that note.
 *   2. Shared English: the two interlinear glosses ("he said" / "saying") share a word.
 *   3. Position in the verse, to choose between otherwise equal candidates.
 * A candidate needs clue 1 or 2; position alone never picks a word.
 */
import { fetchStrongsDefinition, type InterlinearWord } from "./interlinear";

const POINTS = /[֑-ׇ]/g;           // Hebrew vowel points and accents
const HEBREW_WORD = /[א-ת]+/g;      // letters only

const STOP = new Set([
  "a", "an", "the", "and", "or", "but", "of", "to", "in", "on", "at", "for", "from", "with", "by", "into",
  "he", "she", "it", "they", "them", "him", "her", "his", "its", "their", "i", "me", "my", "we", "us", "our",
  "you", "your", "thou", "thee", "thy", "ye", "be", "is", "was", "were", "are", "been", "not", "no",
  "that", "this", "which", "who", "whom", "what", "will", "shall", "so", "as", "all", "one", "ones", "things",
]);

/** Content words of an interlinear gloss, lightly stemmed: "[were] repenting" → ["repent"]. */
function glossWords(gloss: string): Set<string> {
  const out = new Set<string>();
  for (const raw of gloss.toLowerCase().split(/[^a-z]+/)) {
    if (raw.length < 3 || STOP.has(raw)) continue;
    out.add(raw.replace(/(ings?|ed|es|s|ly)$/, "").replace(/(.)\1$/, "$1") || raw);
  }
  return out;
}

const consonants = (s: string) => s.replace(POINTS, "").replace(/[^א-ת]/g, "");

/** Hebrew words a Greek lexicon entry says the Septuagint word translates. */
function hebrewNamedIn(text: string): Set<string> {
  return new Set((text.replace(POINTS, "").match(HEBREW_WORD) ?? []).filter(w => w.length >= 2));
}

async function lexiconText(num: string): Promise<string> {
  const def = await fetchStrongsDefinition(num).catch(() => null);
  return def ? (def.biblical ?? def.definition ?? "") : "";
}

async function hebrewLemma(num: string): Promise<string> {
  const def = await fetchStrongsDefinition(num).catch(() => null);
  return def ? consonants(def.original ?? "") : "";
}

const baseNum = (n: string) => n.replace(/([GH])0*(\d+)[A-Za-z]?$/, "$1$2");

/**
 * Index in `candidates` of the word that matches `selected`, or -1 when nothing does.
 * `selectedIndex` and `selectedCount` place the selected word in its own verse.
 */
export async function findParallelWord(
  selected: InterlinearWord, selectedIndex: number, selectedCount: number, candidates: InterlinearWord[],
): Promise<number> {
  if (!candidates.length || !selected.strongsNum) return -1;
  const fromHebrew = selected.language === "hebrew";
  const selGloss = glossWords(selected.english ?? "");

  // The lexicon side of the link: Hebrew root of the Hebrew word, Hebrew named in the Greek entry.
  const selLemma = fromHebrew ? await hebrewLemma(baseNum(selected.strongsNum)) : "";
  const selNamed = fromHebrew ? null : hebrewNamedIn(await lexiconText(baseNum(selected.strongsNum)));

  let best = -1, bestScore = 0;
  for (let i = 0; i < candidates.length; i++) {
    const cand = candidates[i];
    if (!cand.strongsNum) continue;
    const num = baseNum(cand.strongsNum);

    let linked = false;
    if (fromHebrew && selLemma) linked = hebrewNamedIn(await lexiconText(num)).has(selLemma);
    else if (!fromHebrew && selNamed?.size) {
      const lemma = await hebrewLemma(num);
      linked = !!lemma && selNamed.has(lemma);
    }

    const shared = [...glossWords(cand.english ?? "")].filter(w => selGloss.has(w)).length;
    if (!linked && !shared) continue;

    const posGap = Math.abs(i / Math.max(1, candidates.length - 1) - selectedIndex / Math.max(1, selectedCount - 1));
    const score = (linked ? 10 : 0) + shared * 3 + (1 - posGap) * 2;
    if (score > bestScore) { bestScore = score; best = i; }
  }
  return best;
}
