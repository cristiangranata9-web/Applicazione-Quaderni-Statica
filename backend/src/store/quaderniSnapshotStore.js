import { getDb } from "../services/mongoClient.js";

// Snapshot "congelato" dei Quaderni del Cluster: usato dalla verticalizzazione
// statica per non dover interrogare la Transmedia Library ad ogni visita
// (nessun costo/credito consumato durante la navigazione).
const COLLECTION = "quaderni_snapshot";
const DOC_ID = "quaderni-cluster";

export async function saveSnapshot(items) {
  const db = await getDb();
  const snapshot = { _id: DOC_ID, items, updatedAt: new Date().toISOString(), count: items.length };
  await db.collection(COLLECTION).replaceOne({ _id: DOC_ID }, snapshot, { upsert: true });
  return { count: snapshot.count, updatedAt: snapshot.updatedAt };
}

export async function getSnapshot() {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({ _id: DOC_ID });
}
