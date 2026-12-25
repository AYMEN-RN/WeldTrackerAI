/**
 * URL de base du backend FastAPI.
 * - En **dev** (sans `VITE_API_BASE_URL`) : chaîne vide → requêtes **relatives** (`/api/...`) et **proxy Vite**
 *   vers `127.0.0.1:8000` : même origine que la page (`localhost:5173`), évite CORS / « Failed to fetch ».
 * - En **prod** ou si `VITE_API_BASE_URL` est défini : URL absolue (CORS doit autoriser l’origine du front).
 */
export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL;
  if (typeof raw === "string" && raw.trim()) {
    return raw.replace(/\/$/, "");
  }
  if (import.meta.env.DEV) {
    return "";
  }
  return "http://127.0.0.1:8000";
}

/** Ex. `apiUrl("/api/weld/tick")` → `/api/weld/tick` en dev, ou `http://127.0.0.1:8000/api/weld/tick` en prod. */
export function apiUrl(path: string): string {
  const base = getApiBaseUrl();
  const p = path.startsWith("/") ? path : `/${path}`;
  return `${base}${p}`;
}
