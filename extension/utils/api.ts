import { getSettings } from "./settings";

export interface Category {
  id: string;
  name: string;
  _count?: { links: number };
}

export interface LinkData {
  id: string;
  url: string;
  title: string | null;
  description: string | null;
  pinned: boolean;
  categoryId: string | null;
  category?: { id: string; name: string } | null;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const { baseUrl, token } = await getSettings();
  if (!token) throw new ApiError(401, "No token configured");

  const res = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      message = (await res.json()).message ?? message;
    } catch {
      /* non-JSON body */
    }
    throw new ApiError(res.status, message);
  }

  return res.json() as Promise<T>;
}

export function getCategories(): Promise<Category[]> {
  return request<Category[]>("/api/category");
}

/** Returns the user's existing link for this URL, or null when none exists. */
export async function lookupLink(url: string): Promise<LinkData | null> {
  try {
    return await request<LinkData>(
      `/api/link/lookup?url=${encodeURIComponent(url)}`,
    );
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function createLink(data: {
  url: string;
  title: string;
  description: string;
  categoryId?: string;
}): Promise<LinkData> {
  return request<LinkData>("/api/link", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function updateLink(
  id: string,
  data: Partial<{
    url: string;
    title: string;
    description: string;
    categoryId: string | null;
    pinned: boolean;
  }>,
): Promise<LinkData> {
  return request<LinkData>(`/api/link/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}
