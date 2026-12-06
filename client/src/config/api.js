const rawApiUrl = import.meta.env.VITE_API_URL || "";

export const API_URL = rawApiUrl.trim().replace(/\/+$/, "");

export function buildApiUrl(path) {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return API_URL ? `${API_URL}${cleanPath}` : cleanPath;
}