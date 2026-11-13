/**
 * morphParser.ts — the older one-line grammar summary, now read through grammar.ts so every caller
 * understands the same codes (TAGNT Greek and TAHOT Hebrew/Aramaic).
 */
import { readGrammar, keyPart, scholarLine } from "./grammar";

export interface MorphComponent {
  tech: string;
  plain: string;
}

export interface ParsedMorph {
  raw: string;
  language: "greek" | "hebrew";
  components: MorphComponent[];
  techLine: string;
  plainLine: string;
  isSignificant: boolean;
  note?: string;
}

export function parseMorph(code: string): ParsedMorph | null {
  const r = readGrammar(code);
  if (!r) return null;
  const parts = r.segments.flatMap(s => s.parts);
  const key = keyPart(r);
  return {
    raw: r.code,
    language: r.language === "greek" ? "greek" : "hebrew",
    components: parts.map(p => ({ tech: p.term, plain: p.short })),
    techLine: scholarLine(r),
    plainLine: r.segments.map(s => s.parts.map(p => p.short).join(" · ")).join("  +  "),
    isSignificant: !!key,
    note: key?.learn,
  };
}
