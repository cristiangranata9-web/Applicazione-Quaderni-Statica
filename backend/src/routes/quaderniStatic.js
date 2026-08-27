import { Router } from "express";
import multer from "multer";
import * as transmedia from "../services/transmediaClient.js";
import * as snapshotStore from "../store/quaderniSnapshotStore.js";
import * as attachmentStore from "../store/attachmentStore.js";

const router = Router();
const MEDIA_TYPE = "Edizioni Cluster Minit";
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 20 * 1024 * 1024 } });

// Verticalizzazione statica dei Quaderni del Cluster: sola visualizzazione,
// nessuna IA, nessuna chiamata live alla Transmedia Library (a parte /refresh).
router.get("/", async (req, res) => {
  try {
    const snapshot = await snapshotStore.getSnapshot();
    if (!snapshot) return res.json({ data: [], updatedAt: null, count: 0 });
    res.json({ data: snapshot.items, updatedAt: snapshot.updatedAt, count: snapshot.count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const snapshot = await snapshotStore.getSnapshot();
    const item = (snapshot?.items || []).find((it) => String(it.id) === req.params.id);
    if (!item) return res.status(404).json({ error: "Item non trovato nello snapshot" });
    res.json(item);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Allegati caricati dall'utente per un singolo quaderno (indipendenti dallo
// snapshot congelato: sopravvivono a un "Aggiorna snapshot").
router.get("/:id/attachments", async (req, res) => {
  try {
    const data = await attachmentStore.listAttachments(req.params.id);
    res.json({ data });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/:id/attachments", upload.single("file"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "File mancante" });
  try {
    const result = await attachmentStore.addAttachment({
      itemId: req.params.id,
      filename: req.file.originalname,
      mimetype: req.file.mimetype,
      content: req.file.buffer,
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/attachments/:attachmentId/download", async (req, res) => {
  try {
    const attachment = await attachmentStore.getAttachment(req.params.attachmentId);
    if (!attachment) return res.status(404).json({ error: "Allegato non trovato" });
    const buffer = Buffer.isBuffer(attachment.content) ? attachment.content : Buffer.from(attachment.content.buffer);
    res.setHeader("Content-Type", attachment.mimetype || "application/octet-stream");
    res.setHeader("Content-Disposition", `inline; filename="${encodeURIComponent(attachment.filename)}"`);
    res.send(buffer);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Unica route che interroga davvero la TL: scarica tutti gli item (con
// relazioni) e li congela nello snapshot. Va invocata manualmente quando
// arrivano nuovi quaderni, non ad ogni visita della pagina statica.
router.post("/refresh", async (req, res) => {
  try {
    let page = 1;
    let allItems = [];
    while (true) {
      const { data, has_more } = await transmedia.listItems({ media_type: MEDIA_TYPE, per_page: 50, page });
      allItems = allItems.concat(data);
      if (!has_more) break;
      page += 1;
    }

    const itemsWithRelations = await Promise.all(
      allItems.map(async (item) => {
        const [full, relations] = await Promise.all([
          transmedia.getItem(item.id).catch(() => ({})),
          transmedia.getItemRelations(item.id).catch(() => ({ data: [] })),
        ]);
        // Il dettaglio completo dell'item porta anche "resources" (link al
        // PDF/risorsa originale), assente nella risposta dell'elenco.
        return { ...item, ...full, relations: relations.data || [] };
      }),
    );

    const result = await snapshotStore.saveSnapshot(itemsWithRelations);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

export default router;
