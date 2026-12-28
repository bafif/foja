// The project lives in IndexedDB, in the browser only: no accounts, no server.

import type { History, Project } from "@foja/core";

const DB = "foja";
const STORE = "projects";
const KEY = "current";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const request = fn(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}

export interface Saved {
  project: Project;
  profileId: string;
  /** The versions, when they are on. */
  history?: History;
}

export const loadSaved = () => run<Saved | undefined>("readonly", (s) => s.get(KEY));
export const save = (saved: Saved) => run("readwrite", (s) => s.put(saved, KEY));
export const clearSaved = () => run("readwrite", (s) => s.delete(KEY));

/** A project that another one replaced (a new one, an example, an import, one of these). */
export interface Previous extends Saved {
  id: string;
  /** When it was replaced, ISO 8601. */
  date: string;
}

// The last ones, newest first. Earlier Fojas kept a single one here, as a bare `Saved`.
const PREVIOUS = "previous";
export const KEEP = 10;
const asList = (value: unknown): Previous[] =>
  Array.isArray(value) ? value : value ? [{ ...(value as Saved), id: "0", date: "" }] : [];

/** Changes the list in one transaction, so two changes in a row never lose one another's. */
async function changePrevious(change: (list: Previous[]) => Previous[]): Promise<void> {
  const db = await open();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      const store = tx.objectStore(STORE);
      const request = store.get(PREVIOUS);
      request.onsuccess = () => store.put(change(asList(request.result)), PREVIOUS);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export const loadPrevious = async () => asList(await run<unknown>("readonly", (s) => s.get(PREVIOUS)));
export const removePrevious = (id: string) => changePrevious((list) => list.filter((p) => p.id !== id));
export async function savePrevious(saved: Saved): Promise<void> {
  const added: Previous = { ...saved, id: crypto.randomUUID(), date: new Date().toISOString() };
  try {
    await changePrevious((list) => [added, ...list].slice(0, KEEP));
  } catch {
    // Out of room: the one just replaced matters more than the older ones.
    await changePrevious(() => [added]);
  }
}
