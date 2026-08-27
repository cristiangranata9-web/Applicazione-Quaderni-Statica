import { ObjectId } from "mongodb";
import { getDb } from "../services/mongoClient.js";

// Allegati caricati dall'utente per singolo quaderno (es. materiali extra,
// varianti del documento). Collezione separata dallo snapshot, così un
// refresh dello snapshot congelato non li tocca.
const COLLECTION = "quaderni_attachments";

export async function addAttachment({ itemId, filename, mimetype, content }) {
  const db = await getDb();
  const doc = {
    itemId: String(itemId),
    filename,
    mimetype,
    content,
    size: content.length,
    createdAt: new Date().toISOString(),
  };
  const { insertedId } = await db.collection(COLLECTION).insertOne(doc);
  return { id: insertedId.toString(), filename, mimetype, size: doc.size, createdAt: doc.createdAt };
}

export async function listAttachments(itemId) {
  const db = await getDb();
  const docs = await db
    .collection(COLLECTION)
    .find({ itemId: String(itemId) }, { projection: { content: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map((d) => ({ id: d._id.toString(), filename: d.filename, mimetype: d.mimetype, size: d.size, createdAt: d.createdAt }));
}

export async function getAttachment(id) {
  const db = await getDb();
  return db.collection(COLLECTION).findOne({ _id: new ObjectId(id) });
}
