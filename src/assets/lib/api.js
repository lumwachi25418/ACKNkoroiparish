const apiBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");
const assetBase = apiBase.replace(/\/api$/, "");

export function getAssetUrl(path) {
  return `${assetBase}${path}`;
}

export async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers);
  headers.set("X-Requested-With", "XMLHttpRequest");
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  if (response.status === 204) return null;

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(result.error || "The request could not be completed.");
  }
  return result;
}
