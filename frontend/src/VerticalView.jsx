import React, { useState, useEffect, useMemo, useRef } from "react";
import { ChevronLeft, MapPin, Tag, Loader2, BookOpen, FileText, Network, RefreshCw, Grid3x3, Paperclip, Upload, X } from "lucide-react";
import { C } from "./theme";
import GraphView from "./GraphView";

function Pill({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 12, padding: "6px 12px", borderRadius: 20, cursor: "pointer",
        background: active ? "rgba(139,92,246,0.22)" : C.panel,
        border: `1px solid ${active ? "rgba(139,92,246,0.5)" : C.panelBorder}`,
        color: active ? "#C4B0FA" : C.textDim, whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

function Card({ item, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        cursor: "pointer", background: C.panel, border: `1px solid ${C.panelBorder}`, borderRadius: 12,
        overflow: "hidden", display: "flex", flexDirection: "column", transition: "border-color 0.15s",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.borderColor = C.panelBorderHi)}
      onMouseLeave={(e) => (e.currentTarget.style.borderColor = C.panelBorder)}
    >
      <div style={{ height: 140, background: "rgba(255,255,255,0.03)", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
        {item.cover_url ? (
          <img src={item.cover_url} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <BookOpen size={26} color={C.textFaint} />
        )}
      </div>
      <div style={{ padding: "10px 12px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.text, lineHeight: 1.3, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {item.title}
        </div>
        <div style={{ fontSize: 10.5, color: C.textFaint, fontFamily: "ui-monospace, monospace" }}>
          {(item.categories || []).join(" · ") || item.media_type}
        </div>
      </div>
    </div>
  );
}

function Attachments({ itemId, fetchAttachments, uploadAttachment, attachmentDownloadUrl }) {
  const [attachments, setAttachments] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const loadAttachments = () => {
    setLoadingList(true);
    fetchAttachments(itemId)
      .then((res) => setAttachments(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingList(false));
  };

  useEffect(() => {
    setAttachments([]);
    setError(null);
    loadAttachments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemId]);

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      await uploadAttachment(itemId, file);
      loadAttachments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", color: C.textFaint, fontFamily: "ui-monospace, monospace" }}>
          Allegati
        </div>
        <input ref={fileInputRef} type="file" style={{ display: "none" }} onChange={handleFileSelect} />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          style={{
            display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, padding: "6px 11px", borderRadius: 8,
            background: "rgba(139,92,246,0.18)", border: "1px solid rgba(139,92,246,0.4)", color: "#C4B0FA",
            cursor: uploading ? "default" : "pointer", opacity: uploading ? 0.6 : 1,
          }}
        >
          {uploading ? <Loader2 size={12} style={{ animation: "spin 1s linear infinite" }} /> : <Paperclip size={12} />}
          Aggiungi allegato
        </button>
      </div>
      {error && <div style={{ color: "#e07a7a", fontSize: 12, marginBottom: 8 }}>Errore: {error}</div>}
      {loadingList && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.textDim, fontSize: 12.5 }}>
          <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> Caricamento…
        </div>
      )}
      {!loadingList && attachments.length === 0 && (
        <div style={{ color: C.textFaint, fontSize: 12 }}>Nessun allegato caricato per questo quaderno.</div>
      )}
      {!loadingList && attachments.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {attachments.map((a) => (
            <a
              key={a.id}
              href={attachmentDownloadUrl(a.id)}
              target="_blank"
              rel="noreferrer"
              style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#C4B0FA", padding: "8px 10px", background: C.panel, border: `1px solid ${C.panelBorder}`, borderRadius: 8, textDecoration: "none" }}
            >
              <FileText size={12} /> {a.filename}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

function UploadAttachmentModal({ items, uploadAttachment, onClose }) {
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async () => {
    if (!itemId || !file) return;
    setUploading(true);
    setError(null);
    try {
      await uploadAttachment(itemId, file);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#15121C", border: `1px solid ${C.panelBorderHi}`, borderRadius: 14, padding: 22, width: 380, maxWidth: "90vw" }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ fontSize: 14.5, fontWeight: 700, color: C.text }}>Carica un nuovo allegato</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: C.textDim, cursor: "pointer", padding: 4 }}>
            <X size={16} />
          </button>
        </div>

        {done ? (
          <div style={{ color: C.green, fontSize: 13, marginBottom: 12 }}>Allegato caricato con successo.</div>
        ) : (
          <>
            <div style={{ fontSize: 11, color: C.textFaint, marginBottom: 6, fontFamily: "ui-monospace, monospace" }}>QUADERNO</div>
            <select
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              style={{
                width: "100%", padding: "9px 10px", borderRadius: 8, marginBottom: 14, fontSize: 13,
                background: C.panel, border: `1px solid ${C.panelBorder}`, color: C.text,
              }}
            >
              {items.map((it) => (
                <option key={it.id} value={it.id} style={{ background: "#15121C" }}>{it.title}</option>
              ))}
            </select>

            <div style={{ fontSize: 11, color: C.textFaint, marginBottom: 6, fontFamily: "ui-monospace, monospace" }}>FILE</div>
            <input
              type="file"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              style={{ width: "100%", fontSize: 12.5, color: C.textDim, marginBottom: 16 }}
            />

            {error && <div style={{ color: "#e07a7a", fontSize: 12, marginBottom: 12 }}>Errore: {error}</div>}

            <button
              onClick={handleSubmit}
              disabled={!itemId || !file || uploading}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7, width: "100%", fontSize: 13, padding: "10px 15px", borderRadius: 8,
                background: "rgba(139,92,246,0.22)", border: "1px solid rgba(139,92,246,0.5)", color: "#C4B0FA",
                cursor: !itemId || !file || uploading ? "default" : "pointer", opacity: !itemId || !file || uploading ? 0.6 : 1,
              }}
            >
              {uploading ? <Loader2 size={13} style={{ animation: "spin 1s linear infinite" }} /> : <Upload size={13} />}
              Carica
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Detail({ item, loading, error, onBack, onNavigate, fetchAttachments, uploadAttachment, attachmentDownloadUrl }) {
  return (
    <div style={{ padding: "20px 26px", overflowY: "auto", flex: 1 }}>
      <button
        onClick={onBack}
        style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", color: C.textDim, cursor: "pointer", fontSize: 12.5, marginBottom: 16, padding: 0 }}
      >
        <ChevronLeft size={15} /> Torna all'elenco
      </button>

      {loading && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.textDim, fontSize: 13 }}>
          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Caricamento…
        </div>
      )}
      {error && <div style={{ color: "#e07a7a", fontSize: 13 }}>Errore: {error}</div>}

      {!loading && !error && item && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, maxWidth: 760 }}>
          {item.cover_url && (
            <img src={item.cover_url} alt={item.title} style={{ width: "100%", maxHeight: 340, objectFit: "cover", borderRadius: 12, border: `1px solid ${C.panelBorder}` }} />
          )}
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, color: C.text, marginBottom: 8 }}>{item.title}</div>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12, color: C.textDim }}>
              {item.media_type && (
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Tag size={12} /> {item.media_type}</span>
              )}
              {item.physical_location && (
                <span style={{ display: "flex", alignItems: "center", gap: 5 }}><MapPin size={12} /> {item.physical_location}</span>
              )}
            </div>
            {item.categories?.length > 0 && (
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
                {item.categories.map((c) => (
                  <span key={c} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 20, background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.35)", color: "#C4B0FA" }}>{c}</span>
                ))}
              </div>
            )}
            {item.custom_fields && Object.keys(item.custom_fields).length > 0 && (
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap", fontSize: 12, color: C.textDim, marginTop: 10 }}>
                {Object.entries(item.custom_fields).map(([k, v]) => v && (
                  <span key={k}><strong style={{ color: C.text }}>{k.replace(/_/g, " ")}:</strong> {v}</span>
                ))}
              </div>
            )}
          </div>

          {item.resources?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", color: C.textFaint, marginBottom: 8, fontFamily: "ui-monospace, monospace" }}>Fonti</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {item.resources.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#C4B0FA", padding: "8px 10px", background: C.panel, border: `1px solid ${C.panelBorder}`, borderRadius: 8, textDecoration: "none" }}
                  >
                    <FileText size={12} /> {r.label || r.mime_type || `Risorsa ${r.id}`}
                  </a>
                ))}
              </div>
            </div>
          )}

          <Attachments
            itemId={item.id}
            fetchAttachments={fetchAttachments}
            uploadAttachment={uploadAttachment}
            attachmentDownloadUrl={attachmentDownloadUrl}
          />

          {(item.ai_summary || item.description) && (
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", color: C.textFaint, marginBottom: 6, fontFamily: "ui-monospace, monospace" }}>Descrizione</div>
              <div style={{ fontSize: 13.5, lineHeight: 1.65, color: C.text, whiteSpace: "pre-wrap" }}>{item.ai_summary || item.description}</div>
            </div>
          )}

          {item.relations?.length > 0 && (
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.06em", textTransform: "uppercase", color: C.textFaint, marginBottom: 8, fontFamily: "ui-monospace, monospace", display: "flex", alignItems: "center", gap: 6 }}>
                <Network size={12} /> Contenuti collegati
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {item.relations.map((r) => (
                  <button
                    key={r.id || r.target_id}
                    onClick={() => onNavigate?.(r.target_id)}
                    title={r.rationale || undefined}
                    style={{
                      display: "flex", alignItems: "center", gap: 8, background: r.confirmed ? "rgba(52,211,153,0.09)" : C.panel,
                      border: `1px solid ${r.confirmed ? "rgba(52,211,153,0.32)" : C.panelBorder}`, borderRadius: 20, padding: "6px 12px 6px 6px", cursor: "pointer", color: C.text,
                    }}
                  >
                    {r.target_cover_url ? (
                      <img src={r.target_cover_url} alt="" style={{ width: 22, height: 22, borderRadius: "50%", objectFit: "cover" }} />
                    ) : (
                      <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
                    )}
                    <span style={{ fontSize: 12 }}>{r.title || r.target_title || `Item ${r.target_id}`}</span>
                    {r.confidence_score != null && (
                      <span style={{ fontSize: 9.5, color: C.textFaint, fontFamily: "ui-monospace, monospace" }}>{Math.round(r.confidence_score)}%</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Vista "griglia + dettaglio" per i Quaderni del Cluster (Edizioni Cluster
 * Minit) — versione statica: i dati vengono da uno snapshot congelato in
 * MongoDB (nessuna IA, nessuna interrogazione live della Transmedia Library
 * durante la normale navigazione). Le categorie, come nella versione
 * dinamica, sono derivate a runtime dai dati invece di essere hardcoded.
 */
export default function VerticalView({ fetchList, fetchOne, onRefresh, fetchAttachments, uploadAttachment, attachmentDownloadUrl }) {
  const [items, setItems] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState(null);
  const [mode, setMode] = useState("grid");
  const [showUploadModal, setShowUploadModal] = useState(false);

  const loadList = () => {
    setLoadingList(true);
    setListError(null);
    return fetchList()
      .then((res) => {
        setItems(res.data || []);
        if (res.updatedAt !== undefined) setLastUpdated(res.updatedAt);
      })
      .catch((err) => setListError(err.message))
      .finally(() => setLoadingList(false));
  };

  useEffect(() => {
    loadList();
  }, [fetchList]);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    setRefreshError(null);
    try {
      await onRefresh();
      await loadList();
    } catch (err) {
      setRefreshError(err.message);
    } finally {
      setRefreshing(false);
    }
  };

  const categories = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      (item.categories || []).forEach((c) => {
        if (c.toLowerCase() !== "quaderno") set.add(c);
      });
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, "it"));
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!activeCategory) return items;
    return items.filter((item) => (item.categories || []).includes(activeCategory));
  }, [items, activeCategory]);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingDetail(true);
    setDetailError(null);
    setDetail(null);
    fetchOne(selectedId)
      .then(setDetail)
      .catch((err) => setDetailError(err.message))
      .finally(() => setLoadingDetail(false));
  }, [selectedId, fetchOne]);

  if (selectedId) {
    return (
      <Detail
        item={detail}
        loading={loadingDetail}
        error={detailError}
        onBack={() => setSelectedId(null)}
        onNavigate={(id) => setSelectedId(id)}
        fetchAttachments={fetchAttachments}
        uploadAttachment={uploadAttachment}
        attachmentDownloadUrl={attachmentDownloadUrl}
      />
    );
  }

  return (
    <div style={{ padding: "20px 26px", overflowY: "auto", flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, flexWrap: "wrap", gap: 12 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15.5, fontWeight: 700, color: C.text }}>
            <BookOpen size={17} /> Quaderni del Cluster
          </div>
          <div style={{ fontSize: 12, color: C.textFaint, marginTop: 3 }}>
            Edizioni Cluster Minit: contributi, capitoli e quaderni completi — versione statica (snapshot congelato, zero IA)
          </div>
          <div style={{ fontSize: 11, color: C.textFaint, marginTop: 4 }}>
            {lastUpdated ? `Snapshot aggiornato il ${new Date(lastUpdated).toLocaleString("it-IT")}` : "Snapshot non ancora generato"}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Pill active={mode === "grid"} onClick={() => setMode("grid")}>
            <Grid3x3 size={12} style={{ marginRight: 4, verticalAlign: -2 }} />Griglia
          </Pill>
          <Pill active={mode === "graph"} onClick={() => setMode("graph")}>
            <Network size={12} style={{ marginRight: 4, verticalAlign: -2 }} />Grafo
          </Pill>
          <button
            onClick={() => setShowUploadModal(true)}
            disabled={items.length === 0}
            style={{
              display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, padding: "9px 15px", borderRadius: 10,
              background: "rgba(139,92,246,0.18)", border: "1px solid rgba(139,92,246,0.4)", color: "#C4B0FA",
              cursor: items.length === 0 ? "default" : "pointer", opacity: items.length === 0 ? 0.5 : 1,
            }}
          >
            <Paperclip size={14} /> Carica un nuovo allegato
          </button>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            style={{
              display: "flex", alignItems: "center", gap: 7, fontSize: 12.5, padding: "9px 15px", borderRadius: 10,
              background: "rgba(139,92,246,0.18)", border: "1px solid rgba(139,92,246,0.4)", color: "#C4B0FA",
              cursor: refreshing ? "default" : "pointer", opacity: refreshing ? 0.6 : 1,
            }}
          >
            <RefreshCw size={14} style={refreshing ? { animation: "spin 1s linear infinite" } : undefined} /> Aggiorna snapshot
          </button>
        </div>
      </div>
      {refreshError && <div style={{ color: "#e07a7a", fontSize: 12.5, marginBottom: 14 }}>Errore refresh: {refreshError}</div>}

      {!loadingList && !listError && categories.length > 0 && (
        <div style={{ display: "flex", gap: 7, flexWrap: "wrap", marginBottom: 16 }}>
          <Pill active={!activeCategory} onClick={() => setActiveCategory(null)}>Tutti</Pill>
          {categories.map((cat) => (
            <Pill key={cat} active={activeCategory === cat} onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}>
              {cat}
            </Pill>
          ))}
        </div>
      )}

      {loadingList && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, color: C.textDim, fontSize: 13 }}>
          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> Caricamento…
        </div>
      )}
      {listError && <div style={{ color: "#e07a7a", fontSize: 13 }}>Errore: {listError}</div>}
      {!loadingList && !listError && filteredItems.length === 0 && (
        <div style={{ color: C.textFaint, fontSize: 13 }}>
          {items.length === 0 ? "Nessuno snapshot disponibile: usa \"Aggiorna snapshot\" per generarlo." : "Nessun elemento trovato in questa categoria."}
        </div>
      )}

      {!loadingList && !listError && filteredItems.length > 0 && mode === "grid" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))", gap: 14 }}>
          {filteredItems.map((item) => (
            <Card key={item.id} item={item} onClick={() => setSelectedId(item.id)} />
          ))}
        </div>
      )}

      {!loadingList && !listError && filteredItems.length > 0 && mode === "graph" && (
        <GraphView items={filteredItems} onNavigate={(id) => setSelectedId(id)} />
      )}

      {showUploadModal && (
        <UploadAttachmentModal
          items={items}
          uploadAttachment={uploadAttachment}
          onClose={() => setShowUploadModal(false)}
        />
      )}
    </div>
  );
}
