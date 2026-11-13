import { normalizePath, type DataAdapter } from "obsidian";

/**
 * Bible-text fonts ship with the Bible data (fonts/, written by scripts/fetch-fonts.py) and are
 * registered from disk with the FontFace API, so they work offline and nothing is fetched at run time.
 */
let adapter: DataAdapter | null = null;
let dir = "";
let manifest: Promise<Record<string, FontEntry[]>> | null = null;
const loaded = new Map<string, Promise<void>>();

interface FontEntry { family: string; weight: string; style: string; unicodeRange: string; file: string; }

export function configureFonts(vaultAdapter: DataAdapter, pluginDir: string): void {
  adapter = vaultAdapter; dir = pluginDir; manifest = null; loaded.clear();
}

/** Registers a font by its setting key ("Lora", "Cinzel", …). Unknown keys and "default" do nothing. */
export function loadBundledFont(key: string): Promise<void> {
  if (!adapter || !key || key === "default") return Promise.resolve();
  let task = loaded.get(key);
  if (!task) {
    task = register(key).catch(error => {
      loaded.delete(key);
      console.warn(`ScriptureScribe: could not load the ${key} font`, error);
    });
    loaded.set(key, task);
  }
  return task;
}

async function register(key: string): Promise<void> {
  const a = adapter!;
  manifest ??= a.read(normalizePath(`${dir}/fonts/fonts.json`)).then(raw => JSON.parse(raw));
  const entries = (await manifest)[key];
  if (!entries) return;
  await Promise.all(entries.map(async entry => {
    const data = await a.readBinary(normalizePath(`${dir}/fonts/${entry.file}`));
    const face = new FontFace(entry.family, data, { weight: entry.weight, style: entry.style, unicodeRange: entry.unicodeRange });
    // FontFaceSet.add is missing from this TypeScript version's DOM types.
    (document.fonts as unknown as { add(face: FontFace): void }).add(await face.load());
  }));
}
