// Offline transaction queue, backed by IndexedDB. Namespaced by userId so one
// device can never sync one user's queued transactions as another's, and so
// logout can wipe exactly that user's pending writes (see clearQueue()).
const DB_NAME = 'expense-tracker-offline';
const DB_VERSION = 1;
const STORE_NAME = 'pendingTransactions';

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this environment'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'idempotencyKey' });
        store.createIndex('userId', 'userId', { unique: false });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, mode);
    const store = tx.objectStore(STORE_NAME);
    const result = fn(store);
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => reject(tx.error);
  });
}

export async function queueTransaction(userId, payload) {
  const idempotencyKey = payload.idempotencyKey || crypto.randomUUID();
  const record = { idempotencyKey, userId, payload: { ...payload, idempotencyKey }, createdAt: Date.now() };
  await withStore('readwrite', (store) => store.put(record));
  return record;
}

export async function getPendingTransactions(userId) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const index = tx.objectStore(STORE_NAME).index('userId');
    const results = [];
    const cursorRequest = index.openCursor(IDBKeyRange.only(userId));
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result;
      if (cursor) {
        results.push(cursor.value);
        cursor.continue();
      } else {
        resolve(results.sort((a, b) => a.createdAt - b.createdAt));
      }
    };
    cursorRequest.onerror = () => reject(cursorRequest.error);
  });
}

export async function removePendingTransaction(idempotencyKey) {
  await withStore('readwrite', (store) => store.delete(idempotencyKey));
}

export async function clearQueue(userId) {
  const pending = await getPendingTransactions(userId);
  await withStore('readwrite', (store) => {
    pending.forEach((record) => store.delete(record.idempotencyKey));
  });
}
