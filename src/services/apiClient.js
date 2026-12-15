import { normalizeResponse } from "./wire.js";

export const dataMode = import.meta.env?.VITE_DATA_MODE || "api";
export const apiBase = (import.meta.env?.VITE_API_BASE_URL || "http://localhost:8000/api/v1").replace(/\/$/, "");
const tokenKey = "tacna.api.session";

export function createApiClient({ base, transport = globalThis.fetch, onExpired }) {
  let token = null;
  async function request(path, method = "GET", body) {
    if (!base) throw new Error("Configura VITE_API_BASE_URL para conectar la API.");
    const sentToken = token;
    const headers = { Accept: "application/json" };
    const multipart = body instanceof FormData;
    if (body !== undefined && !multipart) headers["Content-Type"] = "application/json";
    if (sentToken) headers.Authorization = "Bearer " + sentToken;
    let response;
    try {
      response = await transport(base.replace(/\/$/, "") + path, {
        method, headers, body: multipart ? body : JSON.stringify(body)
      });
    } catch {
      throw new Error("Sin conexión con el servidor.");
    }
    if (response.status === 401 && sentToken && sentToken === token) {
      token = null;
      onExpired?.();
      throw new Error("Tu sesión ha vencido.");
    }
    const raw = await response.text();
    let result = null;
    if (raw) {
      try { result = JSON.parse(raw); }
      catch { throw new Error("Respuesta inválida del servidor (" + response.status + ")."); }
    }
    if (!response.ok) {
      const detail = result?.detail;
      const message = Array.isArray(detail) ? detail.map(e => e.msg).join(". ") : detail;
      throw new Error(message || (response.status === 403 ? "Acceso denegado." : "Error HTTP " + response.status));
    }
    return result;
  }
  return { request, setToken(value) { token = value; } };
}
const client = createApiClient({
  base: apiBase,
  onExpired: () => { setToken(null); window.dispatchEvent(new Event("session-expired")); }
});
export function setToken(value) {
  client.setToken(value);
  if (value) sessionStorage.setItem(tokenKey,value);
  else globalThis.sessionStorage?.removeItem(tokenKey);
}
export function storedToken() { return globalThis.sessionStorage?.getItem(tokenKey); }
if (dataMode === "api") client.setToken(storedToken());
export async function request(...args) { return normalizeResponse(await client.request(...args),apiBase); }
export function operation(name, rest) {
  return async (...args) => {
    if (dataMode === "api") return rest(...args);
    if (dataMode !== "mock") throw new Error("Modo de datos desconocido.");
    const { mockApi } = await import("./mockData.js");
    return mockApi[name](...args);
  };
}
