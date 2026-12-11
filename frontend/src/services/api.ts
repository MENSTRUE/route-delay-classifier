import type {
  AnalyticsOverview,
  CompareResponse,
  HealthResponse,
  ModelMode,
  PredictResponse,
  SchemaResponse,
  TriageBatchResponse,
} from "../types/routeDelay";

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8000";

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const payload = await res.json();
      if (typeof payload?.detail === "string") detail = payload.detail;
      else if (Array.isArray(payload?.detail) && payload.detail[0]?.msg) {
        detail = payload.detail[0].msg;
      }
    } catch {
      // ignore non-json error
    }
    throw new Error(detail);
  }
  return (await res.json()) as T;
}

export const routeApi = {
  health: () => requestJson<HealthResponse>("/health"),
  schema: () => requestJson<SchemaResponse>("/api/v1/schema"),
  predict: (mode: ModelMode, features: Record<string, number | string>) =>
    requestJson<PredictResponse>("/api/v1/predict", {
      method: "POST",
      body: JSON.stringify({ mode, features }),
    }),
  compare: (features: Record<string, number | string>) =>
    requestJson<CompareResponse>("/api/v1/predict/compare", {
      method: "POST",
      body: JSON.stringify({ features }),
    }),
  triageSample: (mode: ModelMode, alertBudgetPct: number, limit = 24) =>
    requestJson<TriageBatchResponse>(
      `/api/v1/triage/sample?mode=${mode}&alert_budget_pct=${alertBudgetPct}&limit=${limit}`
    ),
  triageBatch: (
    mode: ModelMode,
    alertBudgetPct: number,
    items: Array<Record<string, number | string>>
  ) =>
    requestJson<TriageBatchResponse>("/api/v1/triage/batch", {
      method: "POST",
      body: JSON.stringify({ mode, alert_budget_pct: alertBudgetPct, items }),
    }),
  analytics: () => requestJson<AnalyticsOverview>("/api/v1/analytics/overview"),
};
