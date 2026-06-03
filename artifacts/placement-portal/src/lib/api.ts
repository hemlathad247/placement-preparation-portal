export function getAuthHeaders(): HeadersInit {
  const token = localStorage.getItem("token");
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
}

export const BASE_URL = import.meta.env.BASE_URL?.replace(/\/$/, "") ?? "";
export const API_BASE = "/api";
