const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

const CLES_TOKEN = {
  access: "bailtrack_access_token",
  refresh: "bailtrack_refresh_token",
};

export function getAccessToken() {
  return localStorage.getItem(CLES_TOKEN.access);
}

export function setTokens(access, refresh) {
  localStorage.setItem(CLES_TOKEN.access, access);
  localStorage.setItem(CLES_TOKEN.refresh, refresh);
}

export function clearTokens() {
  localStorage.removeItem(CLES_TOKEN.access);
  localStorage.removeItem(CLES_TOKEN.refresh);
}

async function actualiserToken() {
  const refresh = localStorage.getItem(CLES_TOKEN.refresh);
  if (!refresh) return null;
  const reponse = await fetch(`${API_BASE}/comptes/jeton/actualiser/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
  if (!reponse.ok) return null;
  const data = await reponse.json();
  localStorage.setItem(CLES_TOKEN.access, data.access);
  return data.access;
}

async function requete(chemin, options = {}, estRetry = false) {
  const token = getAccessToken();
  const reponse = await fetch(`${API_BASE}${chemin}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (reponse.status === 401 && !estRetry) {
    const nouveauToken = await actualiserToken();
    if (nouveauToken) {
      return requete(chemin, options, true);
    }
    clearTokens();
    window.location.href = "/login";
    throw new Error("Session expirée");
  }

  if (!reponse.ok) {
    const erreur = await reponse.json().catch(() => ({}));
    throw new ApiError(reponse.status, erreur);
  }

  if (reponse.status === 204) return null;
  return reponse.json();
}

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.detail || "Une erreur est survenue");
    this.status = status;
    this.data = data;
  }
}

export const api = {
  get: (chemin) => requete(chemin),
  post: (chemin, corps) =>
    requete(chemin, { method: "POST", body: JSON.stringify(corps) }),
  patch: (chemin, corps) =>
    requete(chemin, { method: "PATCH", body: JSON.stringify(corps) }),
  put: (chemin, corps) =>
    requete(chemin, { method: "PUT", body: JSON.stringify(corps) }),
  delete: (chemin) => requete(chemin, { method: "DELETE" }),
};
