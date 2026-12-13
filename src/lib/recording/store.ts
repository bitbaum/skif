/** Recordings in this browser's IndexedDB. */
export type Recording = { id: string; at: string; audio: Blob };

const STORE = "recordings";

function run<T>(mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("skif", 1);
    open.onupgradeneeded = () => open.result.createObjectStore(STORE, { keyPath: "id" });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const transaction = db.transaction(STORE, mode);
      const request = act(transaction.objectStore(STORE));
      transaction.oncomplete = () => {
        db.close();
        resolve(request.result);
      };
      transaction.onabort = () => {
        db.close();
        reject(transaction.error);
      };
    };
  });
}

export const saveRecording = (recording: Recording) => run("readwrite", (s) => s.put(recording));
export const listRecordings = async () => ((await run("readonly", (s) => s.getAll())) as Recording[]).sort((a, b) => b.at.localeCompare(a.at));
export const deleteRecording = (id: string) => run("readwrite", (s) => s.delete(id));
export const deleteAllRecordings = () => run("readwrite", (s) => s.clear());
