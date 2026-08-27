import "dotenv/config";

function required(name) {
  const value = process.env[name];
  if (!value) {
    console.warn(`[config] Variabile d'ambiente mancante: ${name}`);
  }
  return value;
}

// App verticale statica: sola visualizzazione dello snapshot congelato dei
// Quaderni del Cluster. Nessuna IA, nessuna chiave Anthropic/Ollama: l'unica
// chiamata live alla Transmedia Library è quella manuale di /refresh.
export const config = {
  port: process.env.PORT || 3005,
  transmediaBaseUrl: process.env.TRANSMEDIA_BASE_URL || "https://transmedia.desme.digital/api/v1",
  transmediaApiKey: required("TRANSMEDIA_API_KEY_MUSEI"),
  mongodbUri: required("MONGODB_URI"),
};
