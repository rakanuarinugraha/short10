const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

// Ambil token dari localStorage
function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

// Helper untuk request yang butuh auth (pakai JWT token)
async function authFetch(path: string, options: RequestInit = {}) {
  const token = getToken();

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const text = await res.text();

  try {
    return JSON.parse(text);
  } catch (err) {
    console.error("Response bukan JSON valid:", text);

    return {
      success: false,
      message: text || "Response tidak valid",
    };
  }
}

// =====================
// AUTH
// =====================

export async function register(name: string, email: string, password: string) {
  const res = await fetch(`${API_URL}/api/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return res.json();
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API_URL}/api/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

// =====================
// URL
// =====================

export async function shortenURL(title: string, original_url: string, custom_alias?: string) {
  return authFetch("/api/shorten", {
    method: "POST",
    body: JSON.stringify(custom_alias ? { title, original_url, custom_alias } : { title, original_url }),
  });
}

export async function getMyURLs() {
  return authFetch("/api/urls");
}

export async function getURLDetail(id: number) {
  return authFetch(`/api/urls/${id}`);
}

export async function editURL(id: number, title: string, custom_alias: string) {
  const safeId = Number(id);
  return authFetch(`/api/urls/${safeId}`, {
    method: "PUT",
    body: JSON.stringify({ title, custom_alias }),
  });
}

export async function deleteURL(id: number) {
  const safeId = Number(id);
  return authFetch(`/api/urls/${safeId}`, { method: "DELETE" });
}