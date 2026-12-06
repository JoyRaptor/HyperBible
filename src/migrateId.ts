import { normalizePath, type App } from "obsidian";

/**
 * The plugin was called ScriptureScribe (id "scripture-scribe") before it became Hyperbible. Obsidian
 * keeps each plugin in a folder named after its id, so a vault that had the old plugin keeps its
 * settings, installed Bible data, skins and index caches in the old folder. On first start this moves
 * them into Hyperbible's folder and turns the old plugin off, so nothing is downloaded or set up twice.
 */
const OLD_ID = "scripture-scribe";
/** The old plugin's own code stays behind with it. */
const LEAVE = new Set(["main.js", "manifest.json", "styles.css"]);
/** Moved last, and only if everything else moved: they mark the Bible data as complete. */
const LAST = ["kjv.json", "data-version.txt"];
const DONE = `.migrated-from-${OLD_ID}`;

/** Returns true when something was moved (so the caller can say so). Runs before settings load. */
export async function migrateFromOldId(app: App, dir: string): Promise<boolean> {
  const adapter = app.vault.adapter;
  const old = normalizePath(`${app.vault.configDir}/plugins/${OLD_ID}`);
  const here = normalizePath(dir);
  if (here === old || !(await adapter.exists(old))) return false;
  if (await adapter.exists(`${here}/${DONE}`)) return false;

  // Two copies running at once would double every highlight and hover.
  const plugins = (app as any).plugins;
  try {
    if (plugins?.enabledPlugins?.has(OLD_ID)) await plugins.disablePluginAndSave(OLD_ID);
  } catch (error) { console.warn("Hyperbible: could not turn off the old ScriptureScribe plugin", error); }

  const listing = await adapter.list(old);
  const baseName = (path: string) => path.split("/").pop() ?? path;
  let moved = 0, failed = false;
  const move = async (from: string) => {
    const to = normalizePath(`${here}/${baseName(from)}`);
    if (await adapter.exists(to)) return; // never overwrite what Hyperbible already has
    try { await adapter.rename(from, to); moved++; }
    catch (error) { failed = true; console.warn(`Hyperbible: could not move ${from}`, error); }
  };
  for (const path of [...listing.folders, ...listing.files]) {
    const name = baseName(path);
    if (!LEAVE.has(name) && !LAST.includes(name)) await move(path);
  }
  // If anything failed, leave the data markers behind: the data installer then fills the gaps.
  if (!failed) for (const name of LAST) if (await adapter.exists(`${old}/${name}`)) await move(`${old}/${name}`);
  await adapter.write(`${here}/${DONE}`, new Date().toISOString());
  return moved > 0;
}
