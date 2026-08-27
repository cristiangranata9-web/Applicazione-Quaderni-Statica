const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3005";

// Versione statica: snapshot congelato, nessuna chiamata live alla TL a
// parte il refresh manuale.
export async function fetchQuaderniStatic(params = {}) {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${API_BASE}/api/quaderni-static?${qs.toString()}`);
  if (!res.ok) throw new Error(`Errore quaderni statici: ${res.status}`);
  return res.json();
}

export async function fetchQuadernoStatic(id) {
  const res = await fetch(`${API_BASE}/api/quaderni-static/${id}`);
  if (!res.ok) throw new Error(`Errore quaderno statico: ${res.status}`);
  return res.json();
}

export async function refreshQuaderniSnapshot() {
  const res = await fetch(`${API_BASE}/api/quaderni-static/refresh`, { method: "POST" });
  if (!res.ok) throw new Error(`Errore refresh snapshot: ${res.status}`);
  return res.json();
}

export async function fetchAttachments(itemId) {
  const res = await fetch(`${API_BASE}/api/quaderni-static/${itemId}/attachments`);
  if (!res.ok) throw new Error(`Errore allegati: ${res.status}`);
  return res.json();
}

export async function uploadAttachment(itemId, file) {
  const formData = new FormData();
  formData.append("file", file);
  const res = await fetch(`${API_BASE}/api/quaderni-static/${itemId}/attachments`, { method: "POST", body: formData });
  if (!res.ok) throw new Error(`Errore caricamento allegato: ${res.status}`);
  return res.json();
}

export function attachmentDownloadUrl(attachmentId) {
  return `${API_BASE}/api/quaderni-static/attachments/${attachmentId}/download`;
}
