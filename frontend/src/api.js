
const isProduction = import.meta.env.PROD;

export const API_URL = isProduction
  ? "https://eventpass-backend-two.vercel.app/api"
  : "http://localhost:5000/api";

export const SOCKET_URL = isProduction
  ? "https://eventpass-backend-two.vercel.app"
  : "http://localhost:5000";

export async function api(path, options = {}) {
  const token = localStorage.getItem("eventpass_token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data;
}
