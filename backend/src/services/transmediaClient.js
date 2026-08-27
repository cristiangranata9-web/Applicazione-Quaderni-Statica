import { config } from "../config.js";

// Client minimale per la Transmedia Library: usato solo dalla route /refresh
// per congelare lo snapshot dei Quaderni del Cluster (org "musei").
const BASE_URL = config.transmediaBaseUrl.replace(/\/$/, "");

function authHeaders() {
  return {
    Authorization: `Bearer ${config.transmediaApiKey}`,
    "Content-Type": "application/json",
  };
}

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers || {}) },
  });
  if (!res.ok) {
    let message = `Transmedia API error ${res.status}`;
    try {
      const body = await res.json();
      message = body?.error?.message || message;
    } catch {
      // ignore body parse failure, use default message
    }
    throw new Error(message);
  }
  return res.json();
}

export async function listItems(params = {}) {
  const qs = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") qs.set(key, value);
  }
  const query = qs.toString();
  return request(`/items${query ? `?${query}` : ""}`);
}

export async function getItem(id) {
  return request(`/items/${id}`);
}

export async function getItemRelations(id, minScore) {
  const qs = minScore ? `?min_score=${minScore}` : "";
  return request(`/items/${id}/relations${qs}`);
}
