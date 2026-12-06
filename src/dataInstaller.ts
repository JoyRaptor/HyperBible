import { normalizePath, requestUrl, type DataAdapter } from "obsidian";
import { Unzip, UnzipInflate } from "fflate";

/**
 * First-run data install.
 *
 * Obsidian's plugin directory installs only main.js, manifest.json and styles.css. The Bible texts,
 * lexicons, interlinear and search data (~280 MB unpacked) come from this version's GitHub release:
 * the same hyperbible.zip offered for manual install. The release tag must be the bare version
 * ("1.0.0", no "v"), which Obsidian's plugin directory also requires. Manual installs already contain the data,
 * so nothing is downloaded for them.
 */
export const DATA_VERSION = "1.0.0";
export const DATA_URL = `https://github.com/JoyRaptor/HyperBible/releases/download/${DATA_VERSION}/hyperbible.zip`;
export const DATA_SIZE_MB = 78;

const MARKER = "data-version.txt";
/** Written last, so its presence means a previous install (or a manual zip install) finished. */
const SENTINEL = "kjv.json";
/** The plugin's own files (installed by Obsidian) and per-user state are never overwritten. */
const SKIP = new Set(["main.js", "manifest.json", "styles.css", "data.json"]);
const CHUNK = 1 << 20;

export async function isDataInstalled(adapter: DataAdapter, dir: string): Promise<boolean> {
  const marker = normalizePath(`${dir}/${MARKER}`);
  if (await adapter.exists(marker)) return (await adapter.read(marker)).trim() === DATA_VERSION;
  if (!(await adapter.exists(normalizePath(`${dir}/${SENTINEL}`)))) return false;
  await adapter.write(marker, DATA_VERSION); // manual install from the release zip
  return true;
}

export type Progress = (stage: "download" | "install", percent: number) => void;

export async function installData(adapter: DataAdapter, dir: string, progress: Progress,
                                  fetchZip: (url: string) => Promise<ArrayBuffer> = defaultFetch): Promise<number> {
  progress("download", 0);
  const zip = new Uint8Array(await fetchZip(DATA_URL));
  progress("install", 0);

  const ready: { rel: string; data: Uint8Array }[] = [];
  const state: { failure: Error | null } = { failure: null }; // set from fflate's callbacks
  const unzip = new Unzip();
  unzip.register(UnzipInflate);
  unzip.onfile = file => {
    const rel = file.name.replace(/^[^/]*\//, ""); // drop the top-level plugin folder
    if (!rel || rel.endsWith("/") || SKIP.has(rel) || rel.includes("..")) return;
    const parts: Uint8Array[] = [];
    file.ondata = (err, chunk, final) => {
      if (err) { state.failure = err; return; }
      parts.push(chunk);
      if (final) ready.push({ rel, data: concat(parts) });
    };
    file.start();
  };

  const folders = new Set<string>();
  let sentinel: Uint8Array | null = null, written = 0;
  const flush = async () => {
    while (ready.length) {
      const { rel, data } = ready.shift()!;
      if (rel === SENTINEL) { sentinel = data; continue; }
      await writeFile(adapter, dir, rel, data, folders);
      written++;
    }
  };
  // Feed the archive in slices and write each finished file before reading on, so memory stays
  // near the size of the largest single file instead of the whole unpacked data set.
  for (let at = 0; at < zip.length; at += CHUNK) {
    unzip.push(zip.subarray(at, at + CHUNK), at + CHUNK >= zip.length);
    if (state.failure) throw state.failure;
    await flush();
    progress("install", Math.min(99, Math.round((at + CHUNK) / zip.length * 100)));
  }
  if (!sentinel) throw new Error(`the download did not contain ${SENTINEL}`);
  await writeFile(adapter, dir, SENTINEL, sentinel, folders);
  await adapter.write(normalizePath(`${dir}/${MARKER}`), DATA_VERSION);
  progress("install", 100);
  return written + 1;
}

async function defaultFetch(url: string): Promise<ArrayBuffer> {
  return (await requestUrl({ url, throw: true })).arrayBuffer;
}

async function writeFile(adapter: DataAdapter, dir: string, rel: string, data: Uint8Array, folders: Set<string>) {
  const path = normalizePath(`${dir}/${rel}`);
  const parent = path.slice(0, path.lastIndexOf("/"));
  if (parent && !folders.has(parent)) {
    if (!(await adapter.exists(parent))) await adapter.mkdir(parent);
    folders.add(parent);
  }
  await adapter.writeBinary(path, data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer);
}

function concat(parts: Uint8Array[]): Uint8Array {
  if (parts.length === 1) return parts[0];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}
