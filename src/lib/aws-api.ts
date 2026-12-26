export const API_BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
export const IS_CLOUD_API = Boolean(API_BASE_URL);

const TOKEN_STORAGE_KEY = "mab_admin_session_token";

export function getSessionToken(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

export function setSessionToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalized}` : normalized;
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  const token = getSessionToken();
  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
  });
}

const CLOUD_IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_CLOUD_IMAGE_BYTES = 5 * 1024 * 1024;

export async function uploadFileSmart(
  file: File,
  category = "general"
): Promise<{ url: string; originalName: string }> {
  if (IS_CLOUD_API) {
    if (!CLOUD_IMAGE_TYPES.has(file.type)) {
      throw new Error("Only JPG, PNG, and WebP images are allowed on AWS S3 upload.");
    }
    if (file.size <= 0 || file.size > MAX_CLOUD_IMAGE_BYTES) {
      throw new Error("Image size must be 5 MB or less.");
    }

    const metaRes = await apiFetch("/api/admin/upload-url", {
      method: "POST",
      body: JSON.stringify({
        contentType: file.type,
        contentLength: file.size,
      }),
    });
    const metaJson = (await metaRes.json().catch(() => ({}))) as {
      uploadUrl?: string;
      publicUrl?: string;
      error?: string;
    };
    if (!metaRes.ok || !metaJson.uploadUrl || !metaJson.publicUrl) {
      throw new Error(metaJson.error || "Failed to obtain S3 upload URL.");
    }

    const putRes = await fetch(metaJson.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!putRes.ok) {
      throw new Error(`Direct S3 upload failed (${putRes.status}).`);
    }

    return { url: metaJson.publicUrl, originalName: file.name };
  }

  const form = new FormData();
  form.append("file", file);
  form.append("category", category);
  const res = await apiFetch("/api/admin/upload", {
    method: "POST",
    body: form,
  });
  const data = (await res.json()) as {
    asset?: { url: string; originalName: string };
    error?: string;
  };
  if (!res.ok || !data.asset) {
    throw new Error(data.error || "Upload failed.");
  }
  return { url: data.asset.url, originalName: data.asset.originalName };
}
