/**
 * grammar.ts — reads the interlinear grammar codes and explains them at three depths.
 *
 * Greek codes follow TAGNT / Robinson (V-AAI-3S, N-GSF, P-1GS, PRT-N, crasis "P-1NS + G2532=CONJ").
 * Hebrew and Aramaic codes follow TAHOT (HVqw3ms, HR/Ncfsa, Hc/Vqq3cp/Sp3mp): a language letter,
 * then the pieces of one written word separated by "/" (prefixes, the word itself, suffixes).
 *
 * Every grammar term carries four layers so the same reading can be shown to a child or a scholar:
 *   term  — the grammar name ("Aorist")             kind  — what sort of name it is ("tense")
 *   short — a few words for learners                 plain — everyday words for beginners
 *   learn — a fuller explanation, Greek- or Hebrew-specific, shown on tap or as "why it matters"
 */

export type GrammarLevel = "beginner" | "learner" | "scholar";
export type GrammarLanguage = "greek" | "hebrew" | "aramaic";

export interface GrammarTerm {
  term: string;
  kind: string;
  short: string;
  plain: string;
  learn: string;
  /** How much the form matters for the "why it matters" note (0–6). */
  weight?: number;
  /** A very short beginner label for the interlinear tile (parts of speech only). */
  tile?: string;
}

export interface GrammarSegment {
  /** The English for this piece of the word, when the interlinear gloss is split the same way. */
  gloss?: string;
  /** Hebrew words are built from pieces: joined to the front, the word itself, joined to the end. */
  role: "front" | "main" | "end" | "joined";
  parts: GrammarTerm[];
}

export interface GrammarReading {
  code: string;
  language: GrammarLanguage;
  segments: GrammarSegment[];
}

const T = (term: string, kind: string, short: string, plain: string, learn: string, weight = 0, tile?: string): GrammarTerm =>
  ({ term, kind, short, plain, learn, weight, tile });

// ── Shared: person, number, gender ───────────────────────────────────────────

const PERSON: Record<string, GrammarTerm> = {
  "1": T("1st person", "person", "I / we", "the speaker (I, we)",
    "Who is doing it: 1st person is the speaker — \"I\" or \"we\". Greek and Hebrew usually build this into the verb's ending, so a single word like πιστεύω already means \"I believe\"."),
  "2": T("2nd person", "person", "you", "the listener (you)",
    "2nd person is the one being spoken to — \"you\". Greek and Hebrew both show whether \"you\" is one person or many, which English \"you\" hides."),
  "3": T("3rd person", "person", "he / she / it / they", "someone else (he, she, it, they)",
    "3rd person is someone or something being talked about — \"he\", \"she\", \"it\" or \"they\"."),
};

const NUMBER: Record<string, GrammarTerm> = {
  S: T("Singular", "number", "one", "just one",
    "Singular means one. When English \"you\" is ambiguous, the Greek or Hebrew singular shows it is spoken to one person."),
  P: T("Plural", "number", "more than one", "more than one",
    "Plural means more than one. A plural \"you\" is often addressed to a whole church or nation, not one person."),
  D: T("Dual", "number", "a pair", "a pair (two)",
    "Hebrew has a special form for pairs — two hands, two eyes, a pair of things."),
};

const GENDER_LEARN = "Grammatical gender is about a word's form, not always about male or female: λόγος (word) is masculine, πνεῦμα (spirit) is neuter. Matching genders show which words belong together.";
const GENDER: Record<string, GrammarTerm> = {
  M: T("Masculine", "gender", "masculine form", "masculine form", GENDER_LEARN),
  F: T("Feminine", "gender", "feminine form", "feminine form", GENDER_LEARN),
  N: T("Neuter", "gender", "neuter form", "neither masculine nor feminine", GENDER_LEARN),
  C: T("Common", "gender", "either gender", "either gender (same form for both)",
    "Common gender: the same form is used whether the subject is male or female, as with Hebrew \"I\"."),
  B: T("Both", "gender", "either gender", "either gender",
    "This noun can be treated as masculine or feminine."),
};

// ── Greek ────────────────────────────────────────────────────────────────────

const GR_POS: Record<string, GrammarTerm> = {
  N: T("Noun", "part of speech", "names a person, place, thing or idea", "a naming word",
    "A noun names something: a person (Peter), a place (Jerusalem), a thing (bread) or an idea (grace). Greek nouns change their endings to show the job they do in the sentence.", 1, "naming word"),
  V: T("Verb", "part of speech", "an action or state", "a doing word",
    "A verb tells what happens or what something is: believe, go, is. One Greek verb packs in a lot: who does it, how the action is viewed, and whether it's a statement, a wish or a command.", 1, "doing word"),
  A: T("Adjective", "part of speech", "describes a noun", "a describing word",
    "An adjective describes a noun: good, holy, eternal. In Greek it matches its noun's case, number and gender, which shows which noun it belongs to.", 1, "describing"),
  T: T("Article", "part of speech", "\"the\"", "the word \"the\"",
    "Greek has a word for \"the\" but none for \"a\". It changes form to match its noun and can point to something specific or already known. When it's missing, translators often add \"a\".", 2, "\"the\""),
  P: T("Personal pronoun", "part of speech", "I, you, he, she, it", "a stand-in word (I, you, he)",
    "A pronoun stands in for a noun: I, you, he, they. Greek usually leaves \"I\" and \"you\" unsaid because the verb's ending already says it — so a written-out ἐγώ (\"I\") often adds emphasis.", 2, "stand-in"),
  R: T("Relative pronoun", "part of speech", "who, which, that", "a linking word (who, which)",
    "A relative pronoun begins a description of something just mentioned: \"the one who believes\".", 1, "who/which"),
  C: T("Reciprocal pronoun", "part of speech", "one another", "an \"each other\" word",
    "\"One another\": \"love one another\". It always involves more than one person.", 2, "each other"),
  D: T("Demonstrative pronoun", "part of speech", "this, that", "a pointing word (this, that)",
    "Points to something: \"this\" (near) or \"that\" (far). It often marks what the writer wants in focus.", 1, "pointing"),
  K: T("Correlative pronoun", "part of speech", "such, so great", "a matching word (such, so much)",
    "Compares or matches: \"such\", \"so great\", \"as many as\".", 1, "matching"),
  I: T("Interrogative pronoun", "part of speech", "who? what? which?", "a question word (who? what?)",
    "Asks a question: \"who?\", \"what?\", \"why?\".", 1, "question"),
  X: T("Indefinite pronoun", "part of speech", "someone, anyone", "a \"someone\" word",
    "Someone or something not named: \"if anyone…\", \"a certain man\".", 1, "someone"),
  Q: T("Correlative-interrogative pronoun", "part of speech", "how great? what kind?", "a \"what sort?\" word",
    "Asks or compares quality or amount: \"how great?\", \"what kind of?\".", 1, "what sort"),
  F: T("Reflexive pronoun", "part of speech", "myself, himself", "a \"self\" word",
    "Points back to the subject: \"he humbled himself\".", 2, "self word"),
  S: T("Possessive pronoun", "part of speech", "my, your, our", "a \"whose\" word (my, your)",
    "Shows whose something is: \"my\", \"your\", \"our\".", 1, "whose"),
  ADV: T("Adverb", "part of speech", "how, when, where", "a how/when/where word",
    "An adverb tells how, when or where something happens: now, truly, there, quickly.", 1, "how/when"),
  PREP: T("Preposition", "part of speech", "in, into, from, with", "a position word (in, with, from)",
    "A preposition shows how things relate: in, into, through, with. The case of the noun after it can change the meaning: διά with the genitive means \"through\", with the accusative \"because of\".", 2, "position"),
  CONJ: T("Conjunction", "part of speech", "and, but, for, therefore", "a joining word (and, but)",
    "A conjunction joins words or ideas. Small ones carry the argument: γάρ (\"for\") gives a reason, οὖν (\"therefore\") draws a conclusion, δέ often marks the next step.", 2, "joining"),
  COND: T("Conditional", "part of speech", "if", "an \"if\" word",
    "Begins a condition: \"if you love me…\". Greek has several kinds of \"if\" sentences, and the verb's mood shows how real or likely the speaker treats the condition.", 3, "\"if\""),
  PRT: T("Particle", "part of speech", "a small word of tone or emphasis", "a small helper word",
    "Particles add tone, emphasis or logic — \"indeed\", \"then\", \"surely\". They're often hard to translate but shape how a sentence feels.", 1, "helper"),
  INJ: T("Interjection", "part of speech", "an exclamation", "an exclamation (oh! look!)",
    "An exclamation that grabs attention: ἰδού, \"behold!\" — \"look at this!\"", 2, "exclaim"),
  ARAM: T("Aramaic word", "borrowed word", "an Aramaic word", "a word in Aramaic (the language Jesus spoke)",
    "An Aramaic word kept as it was spoken, like Ἀββά (\"Father\") or ταλιθα κουμ (\"little girl, arise\").", 3, "Aramaic"),
  HEB: T("Hebrew word", "borrowed word", "a Hebrew word", "a word kept in Hebrew",
    "A Hebrew word written in Greek letters, like ἀμήν (\"amen\") or ὡσαννά (\"hosanna\").", 3, "Hebrew"),
};

/** Extra tags after a Greek code: N-NSM-P (a person's name), A-ASN-C (comparative), PRT-N (negative)… */
const GR_TAGS: Record<string, GrammarTerm> = {
  P: T("Personal name", "word type", "a person's name", "a person's name", "This word is a person's name."),
  L: T("Place name", "word type", "a place name", "the name of a place", "This word is the name of a place."),
  T: T("Title", "word type", "a title", "a title (like Lord or Christ)",
    "A title rather than an ordinary noun — words like \"Christ\" or \"Lord\" used as a name of honor.", 1),
  G: T("People group", "word type", "a nationality or group", "the name of a people", "Names a people group or where someone is from."),
  PG: T("People group", "word type", "people named after a person", "a family or tribe", "Names a people group descended from a person, like the Israelites."),
  LG: T("People group", "word type", "people from a place", "people from a place", "Names people from a place, like a Samaritan or a Galilean."),
  LI: T("Place name", "word type", "a place name (unchanging)", "the name of a place", "A place name that doesn't change its ending."),
  C: T("Comparative", "degree", "more, -er", "more (bigger, better)",
    "The comparing form: \"greater\", \"more\". Jesus says John the Baptist is μείζων — \"greater\".", 2),
  S: T("Superlative", "degree", "most, -est", "the most (biggest, best)", "The highest degree: \"greatest\", \"least\", \"most\".", 2),
  N: T("Negative", "word type", "not, no", "a \"not\" word",
    "Greek has two words for \"not\": οὐ for plain facts, μή with wishes, commands and possibilities. A question with οὐ expects \"yes\"; one with μή expects \"no\". Together, οὐ μή is the strongest denial: \"never, ever\".", 4),
  I: T("Question", "word type", "asks a question", "a question word", "This word asks a question: \"why?\", \"where?\", \"is it…?\"", 1),
  ARAM: T("Aramaic word", "borrowed word", "an Aramaic word", "a word in Aramaic", "Kept in Aramaic, the everyday language of Jesus' time.", 2),
  HEB: T("Hebrew word", "borrowed word", "a Hebrew word", "a word kept in Hebrew", "A Hebrew word written in Greek letters, like \"amen\" or \"hallelujah\".", 2),
};

const GR_INDECL: Record<string, GrammarTerm> = {
  PRI: T("Indeclinable name", "word type", "a name that never changes form", "a name (its ending never changes)",
    "Many Hebrew names, like Ἀβραάμ or Δαυίδ, were brought into Greek without Greek endings, so their form never changes — the surrounding words show their role."),
  NUI: T("Indeclinable number", "word type", "a number that never changes form", "a number (it never changes form)", "A number word whose form stays the same in every use."),
  OI: T("Indeclinable", "word type", "never changes form", "a word whose ending never changes", "A word whose form stays the same in every use."),
  LI: T("Indeclinable place name", "word type", "a place name that never changes form", "the name of a place", "A place name whose form stays the same."),
};

const GR_TENSE: Record<string, GrammarTerm> = {
  P: T("Present", "tense", "ongoing action", "happening, and keeps happening",
    "Shows the action as ongoing or repeated — a moving picture. \"Whoever believes\" (present) describes someone who keeps on believing. In statements it's usually present time.", 2),
  I: T("Imperfect", "tense", "ongoing action in the past", "was happening, again and again",
    "Ongoing action in the past — \"they were following him\" — or something done again and again: \"he used to teach in the temple\".", 4),
  F: T("Future", "tense", "action to come", "will happen", "Action still to come: \"he will save his people\".", 3),
  A: T("Aorist", "tense", "action seen as a whole", "it happened (the whole event at once)",
    "Greek's plain way to report an event: the action seen as one whole, like a snapshot, without saying whether it lasted. In statements it's usually past (\"God so loved\"). An aorist command means \"do this\" — start, and do it.", 4),
  R: T("Perfect", "tense", "completed, with lasting results", "done — and it still stands",
    "A finished action whose results remain. γέγραπται, \"it is written\", means it was written and still stands written. \"It is finished\" (τετέλεσται) is a perfect: done, and done for good.", 6),
  L: T("Pluperfect", "tense", "had been done, results then in place", "had already been done",
    "An action already complete at some point in the past, with its results in place then: \"he had come\".", 5),
};

const GR_SECOND = T("Second form", "form", "an older-style form, same meaning", "an older way of spelling this form",
  "Some verbs build this tense on an older stem (\"second aorist\" or \"second perfect\"). It looks different but means the same as the regular form.");

const GR_VOICE: Record<string, GrammarTerm> = {
  A: T("Active", "voice", "the subject does it", "someone does it", "The subject does the action: \"Jesus wept\".", 1),
  M: T("Middle", "voice", "the subject acts for or on itself", "does it for themselves",
    "A voice English doesn't have: the subject is involved in its own action — \"he washed himself\", \"she chose for herself\", \"they ask for themselves\".", 4),
  P: T("Passive", "voice", "the subject receives the action", "it was done to them",
    "The subject receives the action: \"he was raised\". When the doer isn't named, the Bible often leaves God as the one acting — sometimes called the \"divine passive\".", 4),
  E: T("Middle or passive", "voice", "middle and passive look alike here", "done for themselves, or done to them",
    "In some tenses the middle and passive look the same; the context decides whether the subject acts for itself or receives the action.", 3),
  D: T("Middle deponent", "voice", "middle in form, active in meaning", "someone does it (the form just looks different)",
    "Some verbs only have middle forms but mean an ordinary action — ἔρχομαι, \"I come\". Read it like an active verb.", 2),
  O: T("Passive deponent", "voice", "passive in form, active in meaning", "someone does it (the form just looks different)",
    "Some verbs use passive forms with an ordinary active meaning — ἀπεκρίθη, \"he answered\". Read it like an active verb.", 2),
  N: T("Middle or passive deponent", "voice", "middle/passive in form, active in meaning", "someone does it (the form just looks different)",
    "This verb's forms look middle or passive, but its meaning is an ordinary action. Read it like an active verb.", 2),
  Q: T("Impersonal active", "voice", "\"it\" does it", "\"it\" does it (it rains)", "An impersonal verb: \"it is necessary\", \"it rains\".", 1),
  X: T("No voice", "voice", "no voice shown", "no voice shown", "This form doesn't mark voice.", 0),
};

const GR_MOOD: Record<string, GrammarTerm> = {
  I: T("Indicative", "mood", "a statement of fact", "says it is so",
    "Presents something as real — a statement or a question about fact: \"God is love\".", 1),
  S: T("Subjunctive", "mood", "possible, intended or wished", "might, could, so that, let us",
    "Something possible, intended or urged: \"so that he might save\", \"let us go\". With οὐ μή it becomes the strongest Greek denial: \"will never, ever\".", 5),
  O: T("Optative", "mood", "a wish", "may it be", "A wish or a remote possibility. μὴ γένοιτο, \"may it never be!\", is Paul's famous one.", 6),
  M: T("Imperative", "mood", "a command", "do it! (a command)",
    "A command or request. A present command often means \"keep doing it\" (or \"stop doing it\" with μή); an aorist command means \"do it\" — this, now, as a whole.", 6),
  N: T("Infinitive", "mood", "the \"to …\" form", "to do", "The verb used like a noun: \"to live is Christ\". It often shows purpose or result.", 4),
  P: T("Participle", "mood", "an \"-ing\" word that describes", "doing (describes someone or something)",
    "A verb used like an adjective: \"the believing one\" — \"whoever believes\". It has case, number and gender like a noun, which shows who it describes.", 5),
  R: T("Imperatival participle", "mood", "a participle used as a command", "an \"-ing\" word used as a command",
    "A participle that works like a command: \"abhorring what is evil\" in Romans 12.", 5),
};

const GR_CASE: Record<string, GrammarTerm> = {
  N: T("Nominative", "case", "the subject", "the one doing it (who? what?)",
    "Marks the subject — who or what does the action: \"God so loved\". Also used for names and titles.", 1),
  G: T("Genitive", "case", "of, from", "\"of\" — belongs to or comes from",
    "Usually \"of\": it shows belonging, source or description. \"The love of God\" can mean God's love for us or our love for God — the genitive leaves room for both, and context decides.", 3),
  D: T("Dative", "case", "to, for, by, with", "to or for someone; by means of",
    "The receiver, the means or the place: \"to him\", \"by grace\", \"in the Spirit\".", 2),
  A: T("Accusative", "case", "the direct object", "the one it is done to",
    "Marks what receives the action: \"God so loved the world\". After some prepositions it shows motion toward.", 1),
  V: T("Vocative", "case", "direct address", "calling someone (O Lord!)", "Used to call or address someone directly: \"Father!\", \"O Lord\".", 2),
};

// ── Hebrew / Aramaic ─────────────────────────────────────────────────────────

const HB_STEM: Record<string, GrammarTerm> = {
  q: T("Qal", "stem", "simple action", "the plain, basic meaning",
    "The basic form of a Hebrew verb: \"he wrote\", \"he broke\". Most Hebrew verbs appear in the Qal. Hebrew changes a verb's meaning by building it on different stems.", 1),
  N: T("Niphal", "stem", "passive or reflexive", "it was done, or done to oneself",
    "Usually the passive or reflexive of the basic meaning: \"was broken\", \"hid himself\".", 4),
  p: T("Piel", "stem", "intensive, or bringing about a state", "done strongly, or made to be",
    "Often makes the action thorough or brings a state about: \"broke\" becomes \"smashed to pieces\"; \"be holy\" becomes \"make holy\".", 5),
  P: T("Pual", "stem", "passive of the Piel", "was done strongly to it", "The passive of the Piel: \"was made holy\", \"was praised\".", 5),
  h: T("Hiphil", "stem", "causative", "made it happen",
    "Causes someone to do something: \"he heard\" becomes \"he made them hear\" (announced); \"he lived\" becomes \"he kept alive\".", 5),
  H: T("Hophal", "stem", "passive of the Hiphil", "was made to (it was caused)", "The passive of the Hiphil: \"was caused to…\", \"was made to lie down\".", 5),
  t: T("Hithpael", "stem", "reflexive or back-and-forth", "did it to themselves",
    "Action done to oneself or again and again: \"sanctified himself\", \"prayed\", \"walked to and fro\".", 5),
  v: T("Hishtaphel", "stem", "a rare reflexive stem", "bowed down (a special form)",
    "A rare stem used for one important verb: הִשְׁתַּחֲוָה, \"to bow down, to worship\".", 5),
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
  z: T("Hithpoel", "stem", "reflexive (rare)", "did it to themselves", "A rare reflexive stem.", 4),
};

/** Aramaic (Daniel, Ezra) uses its own stem names. */
const AR_STEM: Record<string, GrammarTerm> = {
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
  G: T("Ittaphal", "stem", "causative passive (rare)", "was made to", "A rare causative passive.", 4),
};

const HB_FORM: Record<string, GrammarTerm> = {
  p: T("Perfect", "verb form", "completed action (qatal)", "done — seen as complete",
    "Views an action as complete, often in the past: \"God created\". Prophets sometimes use it for the future, as if already certain — the \"prophetic perfect\".", 3),
  q: T("Sequential perfect", "verb form", "\"and then…\" in future or instructions (weqatal)", "and then it will happen",
    "With \"and\" joined in front, a perfect usually carries on a future or a set of instructions: \"and you shall love the LORD your God\".", 4),
  i: T("Imperfect", "verb form", "incomplete or future action (yiqtol)", "will do, or keeps doing",
    "Action not complete: future, repeated or possible — \"he will reign\", \"he would go up year by year\".", 3),
  w: T("Sequential imperfect", "verb form", "\"and then…\" in a story (wayyiqtol)", "and then it happened",
    "Hebrew's main storytelling form: \"And God said… and there was light.\" Each one moves the story to the next event.", 5),
  u: T("Conjunctive imperfect", "verb form", "\"so that… / let it…\" after \"and\"", "so that it may happen",
    "After \"and\", an imperfect that expresses purpose or a wish: \"so that I may build\", \"and let the people say\".", 4),
  h: T("Cohortative", "verb form", "\"let me / let us\"", "let me… / let us…", "Speaker's resolve or urging: \"let us make man in our image\".", 5),
  j: T("Jussive", "verb form", "\"let him / may it\"", "let it be…", "A wish or mild command for someone else: \"let there be light\".", 5),
  v: T("Imperative", "verb form", "a command", "do it! (a command)", "A direct command: \"hear, O Israel\", \"go\".", 5),
  r: T("Active participle", "verb form", "one who does it; ongoing", "the one doing it (-ing)",
    "Describes someone by what they do, or ongoing action: \"the one who keeps\", \"a shepherd\" (literally \"one who shepherds\").", 3),
  s: T("Passive participle", "verb form", "one to whom it is done", "the one it is done to (-ed)", "\"Blessed (is the man)\", \"written\" — describes the result of an action.", 3),
  a: T("Infinitive absolute", "verb form", "emphatic or adverb-like", "surely! (it doubles the verb)",
    "Often doubles a verb for emphasis: \"you shall surely die\" is literally \"dying you shall die\".", 6),
  c: T("Infinitive construct", "verb form", "\"to …\" or \"when …\"", "to do / when it happened", "Like English \"to…\": \"to keep\", or with a preposition \"when he went\".", 2),
};

const HB_STATE: Record<string, GrammarTerm> = {
  a: T("Absolute", "state", "stands on its own", "stands on its own", "The normal form of a noun, standing on its own.", 0),
  c: T("Construct", "state", "\"of\" — linked to the next word", "linked to the next word (\"of\")",
    "Hebrew says \"of\" by changing the first word rather than adding a word: \"house of David\". The construct form leans on the word after it.", 3),
  d: T("Determined", "state", "definite (\"the\")", "a specific one (\"the\")", "In Aramaic, \"the\" is shown by an ending — the determined state.", 2),
};

const HB_NOUN: Record<string, GrammarTerm> = {
  c: T("Noun", "part of speech", "names a person, place, thing or idea", "a naming word",
    "A noun names something: a person, a place, a thing or an idea. Hebrew nouns also show gender and number, and change shape to say \"of\".", 1, "naming word"),
  g: T("Gentilic noun", "part of speech", "names a people group", "the name of a people (like \"Israelite\")", "Names a people or where someone is from: \"the Philistines\", \"a Hittite\".", 1, "people"),
  t: T("Title", "part of speech", "a title or special term", "a title (like Pharaoh)", "A title or special term, like \"Pharaoh\" or \"the adversary\".", 1, "title"),
  p: T("Proper noun", "part of speech", "a name", "a name", "A name of a person, place or people.", 1, "name"),
};

const HB_PROPER: Record<string, GrammarTerm> = {
  m: T("Man's name", "name type", "a man's name", "a man's name", "The name of a man."),
  f: T("Woman's name", "name type", "a woman's name", "a woman's name", "The name of a woman."),
  l: T("Place name", "name type", "a place name", "the name of a place", "The name of a place."),
  t: T("Title", "name type", "a title", "a title", "A title used as a name."),
  g: T("People group", "name type", "a people's name", "the name of a people", "The name of a people group."),
};

const HB_ADJ: Record<string, GrammarTerm> = {
  a: T("Adjective", "part of speech", "describes a noun", "a describing word", "An adjective describes a noun: \"good\", \"great\", \"holy\".", 1, "describing"),
  c: T("Cardinal number", "part of speech", "a number word", "a counting word (one, two, three)",
    "A counting number: one, two, seven. This data also files a few fixed words here, like \"after\", \"between\" and \"very\".", 1, "number"),
  g: T("Gentilic adjective", "part of speech", "belonging to a people", "from a people (like \"Hebrew\")", "Describes someone by their people: \"a Hebrew man\".", 1, "people"),
  o: T("Ordinal number", "part of speech", "first, second, third", "a ranking number (first, second)", "Puts things in order: first, second, seventh.", 1, "ordinal"),
};

const HB_PRON: Record<string, GrammarTerm> = {
  p: T("Personal pronoun", "part of speech", "I, you, he, she", "a stand-in word (I, you, he)",
    "A stand-alone pronoun. Hebrew verbs already show the person, so a written pronoun like אָנֹכִי (\"I\") often adds emphasis.", 2, "stand-in"),
  d: T("Demonstrative pronoun", "part of speech", "this, that", "a pointing word (this, that)", "Points to something: \"this\", \"that\", \"these\".", 1, "pointing"),
  f: T("Indefinite pronoun", "part of speech", "someone, anything", "a \"someone\" word", "Someone or something not named.", 1, "someone"),
  i: T("Interrogative pronoun", "part of speech", "who? what?", "a question word (who? what?)", "Asks a question: מִי \"who?\", מָה \"what?\".", 1, "question"),
  r: T("Relative pronoun", "part of speech", "who, which, that", "a linking word (who, which)", "Begins a description: \"the one who…\".", 1, "who/which"),
};

const HB_PARTICLE: Record<string, GrammarTerm> = {
  a: T("Particle", "part of speech", "\"the\", or calling out (O…)", "a small marker word", "A small marker; here mostly \"the\", or \"O\" when calling out to someone.", 1, "marker"),
  d: T("Definite article", "part of speech", "\"the\"", "the word \"the\"",
    "Hebrew \"the\" (הַ) is a single letter joined to the front of the word. Hebrew has no word for \"a\". Joined to an \"-ing\" word (a participle), \"the\" often means \"the one who…\": \"the going ones\" is read \"who went\".", 2, "\"the\""),
  e: T("Exhortation particle", "part of speech", "please, now", "\"please\" or \"now\"", "Softens or urges a request: נָא, \"please, now\".", 2, "please"),
  i: T("Interrogative particle", "part of speech", "turns it into a question", "a question marker", "Turns a sentence into a yes/no question.", 2, "question"),
  j: T("Interjection", "part of speech", "behold!, oh!, alas!", "an exclamation (look!)", "Grabs attention: הִנֵּה, \"behold!\" — \"look at this!\"", 3, "exclaim"),
  m: T("Demonstrative particle", "part of speech", "this, that", "a pointing word", "Points to something near or far.", 1, "pointing"),
  n: T("Negative particle", "part of speech", "not, no", "a \"not\" word",
    "Hebrew has several \"not\" words: לֹא for plain denials and lasting prohibitions (\"you shall not\"), אַל for an immediate \"don't\".", 3, "\"not\""),
  o: T("Object marker", "part of speech", "marks the direct object (אֵת)", "points to the thing it's done to",
    "אֵת isn't translated; it marks the definite direct object: \"God created אֵת the heavens and אֵת the earth\".", 4, "object"),
  r: T("Relative particle", "part of speech", "who, which, that (אֲשֶׁר)", "a linking word (who, which)", "אֲשֶׁר links a description to a word: \"the land which I will show you\".", 1, "who/which"),
  c: T("Linking particle", "part of speech", "for, that, if, when (כִּי)", "a linking word (for, that, if)",
    "Usually כִּי: it gives a reason (\"for\"), reports (\"that\"), sets a condition (\"if\") or contrasts (\"but rather\").", 2, "linking"),
};

const HB_SUFFIX: Record<string, GrammarTerm> = {
  p: T("Pronoun suffix", "ending", "his, her, my, them…", "an ending meaning his, my, them…",
    "Hebrew joins pronouns to the end of words: \"his word\", \"he saw them\", \"with me\".", 2),
  d: T("Directional ending", "ending", "toward", "an ending meaning \"toward\"", "An ending that means motion toward: \"toward the land\", \"heavenward\".", 2),
  h: T("Extra ending", "ending", "emphasis or poetry", "an extra ending", "An extra ending that adds emphasis or rhythm without changing the meaning.", 1),
  n: T("Extra ending", "ending", "emphasis or poetry", "an extra ending", "An extra ending (nun) that adds emphasis or rhythm without changing the meaning.", 1),
};

const HB_SIMPLE: Record<string, GrammarTerm> = {
  R: T("Preposition", "part of speech", "in, to, from, with", "a position word (in, to, from)",
    "A preposition shows how things relate: in, to, from, with. Some are a single letter joined to the front of the next word.", 1, "position"),
  C: T("Conjunction", "part of speech", "and, but, so", "a joining word (and, but)",
    "Hebrew \"and\" (וְ) is one letter joined to the front of the next word. It can mean \"and\", \"but\", \"then\" or \"so\".", 1, "joining"),
  c: T("Sequential \"and\"", "part of speech", "\"and then\" — joins events in order", "the \"and then\" word that moves the story forward",
    "The \"and\" joined to a storytelling or sequential verb. It ties each event to the one before: \"and God said… and it was so\".", 2, "and then"),
  D: T("Adverb", "part of speech", "how, when, where", "a how/when/where word", "Tells how, when or where something happens.", 1, "how/when"),
};

const RD = T("Preposition with \"the\"", "part of speech", "in the, to the, from the", "a position word with \"the\" joined in",
  "A one-letter preposition with \"the\" melted into it: בַּ = \"in the\", לַ = \"to the\".", 1, "position");

// ── Readers ──────────────────────────────────────────────────────────────────

const push = (out: GrammarTerm[], t: GrammarTerm | undefined) => { if (t) out.push(t); };

/** Case-number-gender as in "NSM". */
function readCNG(s: string, out: GrammarTerm[]): void {
  push(out, GR_CASE[s[0]]); push(out, NUMBER[s[1]]); push(out, GENDER[s[2]]);
}

function readGreekCode(code: string): GrammarTerm[] {
  const out: GrammarTerm[] = [];
  const parts = code.trim().split("-");
  const head = parts[0];

  if (head === "V") {
    let m = parts[1] ?? "";
    const second = m.startsWith("2");
    if (second) m = m.slice(1);
    out.push(GR_POS.V);
    push(out, GR_TENSE[m[0]]);
    if (second) out.push(GR_SECOND);
    push(out, GR_VOICE[m[1]]);
    push(out, GR_MOOD[m[2]]);
    const rest = parts[2] ?? "";
    if (/^\d/.test(rest)) { push(out, PERSON[rest[0]]); push(out, NUMBER[rest[1]]); }
    else if (rest) readCNG(rest, out);
    for (const tag of parts.slice(3)) push(out, GR_TAGS[tag]);
    return out;
  }

  const pos = GR_POS[head];
  if (!pos) return out;
  out.push(pos);
  const body = parts[1] ?? "";

  if (GR_INDECL[body]) {
    out.push(GR_INDECL[body]);
  } else if (head === "P" && /^\d/.test(body)) {
    // Personal pronoun, 1st/2nd person: P-1GS = person, case, number.
    push(out, PERSON[body[0]]); push(out, GR_CASE[body[1]]); push(out, NUMBER[body[2]]);
  } else if (head === "F" && /^\d/.test(body)) {
    push(out, PERSON[body[0]]); readCNG(body.slice(1), out);
  } else if (head === "S" && /^\d/.test(body)) {
    // Possessive: S-1SASN = person, possessor's number, then case-number-gender.
    push(out, PERSON[body[0]]); readCNG(body.slice(2), out);
  } else if (["N", "A", "T", "P", "R", "C", "D", "K", "I", "X", "Q", "F", "S"].includes(head) && /^[NGDAV][SP][MFN]?$/.test(body)) {
    readCNG(body, out);
  } else if (GR_TAGS[body]) {
    out.push(GR_TAGS[body]);
  }
  for (const tag of parts.slice(2)) push(out, GR_TAGS[tag]);
  return out;
}

function readHebrewPiece(p: string, aramaic: boolean): GrammarTerm[] {
  const out: GrammarTerm[] = [];
  const k = p[0], t = p[1] ?? "";
  if (k === "V") {
    out.push(GR_POS.V);
    push(out, (aramaic ? AR_STEM : HB_STEM)[t]);
    const form = p[2] ?? "";
    push(out, HB_FORM[form]);
    const rest = p.slice(3);
    if (form === "r" || form === "s") {
      push(out, GENDER[rest[0]?.toUpperCase()]); push(out, NUMBER[rest[1]?.toUpperCase()]); push(out, HB_STATE[rest[2]]);
    } else if (/^\d/.test(rest)) {
      push(out, PERSON[rest[0]]); push(out, GENDER[rest[1]?.toUpperCase()]); push(out, NUMBER[rest[2]?.toUpperCase()]);
    }
    return out;
  }
  if (k === "N") {
    push(out, HB_NOUN[t]);
    if (t === "p") { push(out, HB_PROPER[p[2]]); return out; }
    push(out, GENDER[p[2]?.toUpperCase()]); push(out, NUMBER[p[3]?.toUpperCase()]); push(out, HB_STATE[p[4]]);
    return out;
  }
  if (k === "A") {
    push(out, HB_ADJ[t]);
    push(out, GENDER[p[2]?.toUpperCase()]); push(out, NUMBER[p[3]?.toUpperCase()]); push(out, HB_STATE[p[4]]);
    return out;
  }
  if (k === "P") {
    push(out, HB_PRON[t]);
    const rest = p.slice(2);
    if (/^\d/.test(rest)) { push(out, PERSON[rest[0]]); push(out, GENDER[rest[1]?.toUpperCase()]); push(out, NUMBER[rest[2]?.toUpperCase()]); }
    else { push(out, GENDER[rest[0]?.toUpperCase()]); push(out, NUMBER[rest[1]?.toUpperCase()]); }
    return out;
  }
  if (k === "S") {
    push(out, HB_SUFFIX[t]);
    const rest = p.slice(2);
    if (/^\d/.test(rest)) { push(out, PERSON[rest[0]]); push(out, GENDER[rest[1]?.toUpperCase()]); push(out, NUMBER[rest[2]?.toUpperCase()]); }
    return out;
  }
  if (k === "T") { push(out, HB_PARTICLE[t]); return out; }
  if (k === "R" && t === "d") { out.push(RD); return out; }
  push(out, HB_SIMPLE[k]);
  return out;
}

/**
 * Reads a grammar code. `gloss` is the interlinear English; for Hebrew it is split on "/" the same
 * way as the code, so each piece of the word is shown with its own English.
 */
export function readGrammar(code: string | undefined | null, gloss?: string): GrammarReading | null {
  if (!code || !code.trim()) return null;
  const raw = code.trim();

  // Hebrew / Aramaic (TAHOT): language letter, then pieces joined by "/".
  if (/^[HA][A-Za-z]/.test(raw) && !raw.includes("-") && !/^(ADV|ARAM|HEB)$/.test(raw)) {
    const aramaic = raw[0] === "A";
    const pieces = raw.slice(1).split("/").filter(Boolean);
    const glosses = (gloss ?? "").split("/").map(g => g.trim());
    const lastMain = pieces.reduce((last, piece, i) => piece[0] === "S" ? last : i, -1);
    const segments = pieces.map((piece, i): GrammarSegment => ({
      gloss: glosses.length === pieces.length ? glosses[i] || undefined : undefined,
      role: piece[0] === "S" ? "end" : i < lastMain ? "front" : "main",
      parts: readHebrewPiece(piece, aramaic),
    })).filter(s => s.parts.length);
    if (!segments.length) return null;
    return { code: raw, language: aramaic ? "aramaic" : "hebrew", segments };
  }

  // Greek (TAGNT). Crasis joins two words: "P-1NS + G2532=CONJ" (κἀγώ = καί + ἐγώ).
  const pieces = raw.split(/\s*\+\s*/).map(p => p.includes("=") ? p.slice(p.indexOf("=") + 1) : p);
  const segments = pieces.map((piece, i): GrammarSegment => ({
    gloss: pieces.length === 1 ? gloss?.trim() || undefined : undefined,
    role: pieces.length > 1 ? "joined" : "main",
    parts: readGreekCode(piece),
  })).filter(s => s.parts.length);
  if (!segments.length) return null;
  return { code: raw, language: "greek", segments };
}

/** The main segment: the word itself (not a prefix or suffix). */
export function mainSegment(r: GrammarReading): GrammarSegment {
  return r.segments.find(s => s.role === "main") ?? r.segments[0];
}

/** The part most worth explaining — the "why it matters" note. */
export function keyPart(r: GrammarReading): GrammarTerm | null {
  let best: GrammarTerm | null = null;
  for (const s of r.segments) for (const p of s.parts) if ((p.weight ?? 0) >= 3 && (!best || (p.weight ?? 0) > (best.weight ?? 0))) best = p;
  return best;
}

/** Compact scholar's parsing: "Verb · Aorist · Active · Indicative · 3rd person · Singular". */
export function scholarLine(r: GrammarReading): string {
  return r.segments.map(s => s.parts.map(p => p.term).join(" · ")).join("  +  ");
}

/** Learner's line: terms with their short meanings. */
export function learnerLine(r: GrammarReading): string {
  return r.segments.map(s => s.parts.map(p => `${p.term} (${p.short})`).join(" · ")).join("  +  ");
}

/** Very short label for an interlinear tile at beginner level: "doing word", "naming word". */
export function tileLabel(code: string | undefined | null): string | null {
  const r = readGrammar(code);
  if (!r) return null;
  const pos = mainSegment(r).parts[0];
  return pos?.tile ?? pos?.plain ?? null;
}
