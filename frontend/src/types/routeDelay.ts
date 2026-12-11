export type ModelMode = "nowcast" | "static";

export interface UiFieldSpec {
  name: string;
  type: "numeric" | "categorical";
  default: number | string;
  min: number | null;
  max: number | null;
  options: string[];
}

export interface ClassItem {
  id: number | string;
  label: string;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  available_modes: ModelMode[];
  feature_counts: Record<string, number>;
  class_count: number;
  sample_rows_loaded: number;
}

export interface SchemaResponse {
  available_modes: ModelMode[];
  classes: ClassItem[];
  feature_names: Record<string, string[]>;
  ui_fields: Record<string, UiFieldSpec[]>;
  feature_spec: Record<string, unknown>;
  model_metadata: Record<string, unknown>;
}

export interface PredictResponse {
  mode: string;
  predicted_class_id: number | string;
  predicted_label: string;
  delay_risk_score: number;
  probabilities: Record<string, number>;
  inference_ms: number;
  feature_count: number;
}

export interface CompareResponse {
  comparison: Record<string, PredictResponse>;
  nowcast_minus_static_risk: number | null;
}

export interface RankedRouteItem {
  rank: number;
  row_id: string;
  dispatch_alert: boolean;
  predicted_class_id: number | string;
  predicted_label: string;
  delay_risk_score: number;
  probabilities: Record<string, number>;
  features: Record<string, number | string>;
}

export interface TriageBatchResponse {
  mode: string;
  total_routes: number;
  alert_budget_pct: number;
  alert_count: number;
  cutoff_risk_score: number;
  inference_ms: number;
  ranked_routes: RankedRouteItem[];
}

export interface AnalyticsOverview {
  model_metadata: Record<string, unknown>;
  feature_spec: Record<string, unknown>;
  classes: ClassItem[];
  csv_reports: Record<string, Array<Record<string, unknown>>>;
  json_reports: Record<string, unknown>;
}
