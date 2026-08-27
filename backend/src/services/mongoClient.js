import { MongoClient } from "mongodb";
import { config } from "../config.js";

const DB_NAME = "archivio_ai";

// Connessione singleton lazy: il client viene creato/connesso solo al primo
// utilizzo effettivo (primo salvataggio/ricerca), non all'avvio del server,
// così il backend continua a partire anche se MONGODB_URI non è ancora
// configurata (utile in sviluppo locale).
let dbPromise = null;

export function getDb() {
  if (!config.mongodbUri) {
    throw new Error("MONGODB_URI non configurato: impossibile accedere allo storage persistente su MongoDB.");
  }
  if (!dbPromise) {
    // family: 4 forza la risoluzione IPv4: su alcuni host cloud (es. Render)
    // la risoluzione IPv6 verso Atlas causa un errore TLS ("SSL alert number
    // 80 / internal error") durante l'handshake.
    const client = new MongoClient(config.mongodbUri, { family: 4 });
    dbPromise = client.connect().then(() => client.db(DB_NAME));
  }
  return dbPromise;
}
