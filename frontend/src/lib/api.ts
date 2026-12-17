
export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

const TOKEN_KEY = "bolibridge_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(status: number, message: string, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

async function parseResponseBody(res: Response): Promise<unknown> {
  const text = await res.text();

  if (!text) return null;

  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function getErrorMessage(data: unknown, status: number): string {
  if (
    typeof data === "object" &&
    data !== null &&
    "detail" in data
  ) {
    const detail = (data as { detail: unknown }).detail;

    if (typeof detail === "string") return detail;

    if (detail !== null && detail !== undefined) {
      return JSON.stringify(detail);
    }
  }

  if (typeof data === "string" && data.trim()) {
    return data;
  }

  return `HTTP ${status}`;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {},
  withAuth = false
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };

  if (withAuth) {
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await parseResponseBody(res);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      getErrorMessage(data, res.status),
      data
    );
  }

  return data as T;
}

export type RegisterPayload = {
  email: string;
  password: string;
  full_name?: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};

export type TokenResponse = {
  access_token: string;
  token_type: string;
  expires_in_minutes: number;
};

export type UserResponse = {
  id: string;
  email: string;
  full_name: string | null;
  is_active: boolean;
  created_at: string;
};

export type ProjectResponse = {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  created_at: string;
};

export type DashboardSummary = {
  user: {
    id: string;
    email: string;
    full_name: string | null;
  };
  organization: {
    id: string;
    name: string;
    slug: string;
  };
  wallet: {
    balance_units: number;
    currency: string;
  };
  counts: {
    projects: number;
    usage_records: number;
    usage_units: number;
  };
};

export type APIKeyResponse = {
  id: string;
  project_id: string;
  name: string;
  prefix: string;
  is_active: boolean;
  created_at: string;
};

export type APIKeyCreated = APIKeyResponse & {
  full_key: string;
};

export type WalletInfo = {
  balance_units: number;
  currency: string;
};

export type UsageItem = {
  id: string;
  product_code: string;
  units: number;
  cost_units: number;
  created_at: string;
};

export type UsageList = {
  total_units: number;
  count: number;
  items: UsageItem[];
};

export type Transaction = {
  id: string;
  amount_units: number;
  balance_after: number;
  type: string;
  description: string | null;
  created_at: string;
};

export type STTResponse = {
  text: string;
  language: string;
  duration_seconds: number;
  model: string;
  request_id: string;
};

export const register = (p: RegisterPayload) =>
  apiFetch<TokenResponse>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify(p),
    }
  );

export const login = (p: LoginPayload) =>
  apiFetch<TokenResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(p),
    }
  );

export const me = () =>
  apiFetch<UserResponse>("/auth/me", {}, true);

export const listProjects = () =>
  apiFetch<ProjectResponse[]>("/v1/projects", {}, true);

export const createProject = (
  p: { name: string; description?: string }
) =>
  apiFetch<ProjectResponse>(
    "/v1/projects",
    {
      method: "POST",
      body: JSON.stringify(p),
    },
    true
  );

export const dashboardSummary = () =>
  apiFetch<DashboardSummary>("/dashboard/summary", {}, true);

export const listKeys = () =>
  apiFetch<APIKeyResponse[]>("/v1/keys", {}, true);

export const createKey = (
  project_id: string,
  name: string,
  is_live = false
) =>
  apiFetch<APIKeyCreated>(
    "/v1/keys",
    {
      method: "POST",
      body: JSON.stringify({
        project_id,
        name,
        is_live,
      }),
    },
    true
  );

export const revokeKey = (id: string) =>
  apiFetch<void>(
    `/v1/keys/${id}`,
    {
      method: "DELETE",
    },
    true
  );

export const getWallet = () =>
  apiFetch<WalletInfo>("/v1/wallet", {}, true);

export const topupWallet = (amount_units: number) =>
  apiFetch<WalletInfo>(
    "/v1/billing/topup",
    {
      method: "POST",
      body: JSON.stringify({ amount_units }),
    },
    true
  );

export const getTransactions = () =>
  apiFetch<Transaction[]>("/v1/transactions", {}, true);

export const getUsage = () =>
  apiFetch<UsageList>("/v1/usage", {}, true);

// Speech-to-Text

export async function transcribeAudio(
  apiKey: string,
  file: File
): Promise<STTResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/v1/stt/transcribe`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    body: formData,
  });

  const data = await parseResponseBody(res);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      getErrorMessage(data, res.status),
      data
    );
  }

  return data as STTResponse;
}

// Text-to-Speech

export type TTSResponse = {
  audioUrl: string;
  duration: number;
  cost: number;
  requestId: string;
  model: string;
  format: string;
  fileSize: number;
};

export async function synthesizeSpeech(
  apiKey: string,
  text: string,
  voice = "toy-1"
): Promise<TTSResponse> {
  const res = await fetch(`${API_BASE}/v1/tts/synthesize`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      text,
      voice,
    }),
  });

  if (!res.ok) {
    const data = await parseResponseBody(res);

    throw new ApiError(
      res.status,
      getErrorMessage(data, res.status),
      data
    );
  }

  const blob = await res.blob();

  return {
    audioUrl: URL.createObjectURL(blob),
    duration: Number(
      res.headers.get("X-Duration-Seconds") || 0
    ),
    cost: Number(
      res.headers.get("X-Cost-Units") || 0
    ),
    requestId:
      res.headers.get("X-Request-Id") || "",
    model:
      res.headers.get("X-Model") || "Not provided",
    format:
      blob.type || "audio/wav",
    fileSize: blob.size,
  };
}

// Optional API key storage on this browser/device.
// Only save a key when the user explicitly chooses
// "Save on this device".

export type SavedAPIKey = {
  id: string;
  name: string;
  full_key: string;
};

const SAVED_API_KEY_STORAGE = "bolibridge_saved_api_key";

export function getSavedApiKey(): SavedAPIKey | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(
      SAVED_API_KEY_STORAGE
    );

    if (!raw) return null;

    const saved = JSON.parse(raw) as SavedAPIKey;

    if (!saved.id || !saved.full_key || !saved.name) {
      return null;
    }

    return saved;
  } catch {
    return null;
  }
}

export function saveApiKeyOnDevice(
  key: SavedAPIKey
): void {
  if (typeof window === "undefined") return;

  window.localStorage.setItem(
    SAVED_API_KEY_STORAGE,
    JSON.stringify(key)
  );
}

export function removeSavedApiKey(): void {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(
    SAVED_API_KEY_STORAGE
  );
}
