import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  BarChart3,
  Download,
  GitCompare,
  Layers,
  RefreshCw,
  ShieldAlert,
  Sliders,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { routeApi } from "../services/api";
import type {
  AnalyticsOverview,
  CompareResponse,
  HealthResponse,
  ModelMode,
  SchemaResponse,
  TriageBatchResponse,
} from "../types/routeDelay";

type TabId = "simulator" | "queue" | "audit";

export function RouteDelayConsole() {
  const [tab, setTab] = useState<TabId>("simulator");
  const [mode, setMode] = useState<ModelMode>("nowcast");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [schema, setSchema] = useState<SchemaResponse | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);

  const [featureValues, setFeatureValues] = useState<Record<string, number | string>>({});
  const [compareResult, setCompareResult] = useState<CompareResponse | null>(null);

  const [alertBudgetPct, setAlertBudgetPct] = useState<number>(15);
  const [triage, setTriage] = useState<TriageBatchResponse | null>(null);
  const [selectedReport, setSelectedReport] = useState<string>("");

  const [loadingInit, setLoadingInit] = useState<boolean>(true);
  const [loadingScore, setLoadingScore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function init() {
      setLoadingInit(true);
      setError(null);
      try {
        const [h, s, a] = await Promise.all([
          routeApi.health(),
          routeApi.schema(),
          routeApi.analytics(),
        ]);
        if (!alive) return;
        setHealth(h);
        setSchema(s);
        setAnalytics(a);

        const defaultMode: ModelMode = s.available_modes.includes("nowcast")
          ? "nowcast"
          : (s.available_modes[0] || "static");
        setMode(defaultMode);

        const mergedDefaults: Record<string, number | string> = {};
        for (const m of s.available_modes) {
          for (const f of s.ui_fields[m] || []) {
            mergedDefaults[f.name] = f.default;
          }
        }
        setFeatureValues(mergedDefaults);

        const reportNames = Object.keys(a.csv_reports || {});
        if (reportNames.length > 0) {
          setSelectedReport(
            reportNames.includes("validation_selection")
              ? "validation_selection"
              : reportNames[0]
          );
        }

        const t = await routeApi.triageSample(defaultMode, 15, 24);
        if (alive) setTriage(t);
      } catch (err) {
        if (!alive) return;
        setError(err instanceof Error ? err.message : "Backend API unreachable");
      } finally {
        if (alive) setLoadingInit(false);
      }
    }
    init();
    return () => {
      alive = false;
    };
  }, []);

  const runLiveCompare = useCallback(async () => {
    if (!health?.model_loaded || Object.keys(featureValues).length === 0) return;
    setLoadingScore(true);
    setError(null);
    try {
      const res = await routeApi.compare(featureValues);
      setCompareResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed");
    } finally {
      setLoadingScore(false);
    }
  }, [health?.model_loaded, featureValues]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runLiveCompare();
    }, 130);
    return () => clearTimeout(timer);
  }, [runLiveCompare]);

  const reloadQueue = async (nextMode: ModelMode, nextBudget: number) => {
    if (!health?.model_loaded) return;
    try {
      const res = await routeApi.triageSample(nextMode, nextBudget, 24);
      setTriage(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Queue scoring failed");
    }
  };

  const activeFields = useMemo(() => {
    return schema?.ui_fields[mode] || [];
  }, [schema, mode]);

  const activePred = compareResult?.comparison?.[mode] || null;
  const probChartData = useMemo(() => {
    if (!activePred) return [];
    return Object.entries(activePred.probabilities).map(([label, val]) => ({
      label,
      pct: Number((val * 100).toFixed(2)),
    }));
  }, [activePred]);

  const queueChartData = useMemo(() => {
    return (triage?.ranked_routes || []).map((r) => ({
      id: r.row_id,
      pct: Number((r.delay_risk_score * 100).toFixed(2)),
      alert: r.dispatch_alert,
    }));
  }, [triage]);

  const exportQueueCsv = () => {
    if (!triage || triage.ranked_routes.length === 0) return;
    const headers = ["rank", "row_id", "mode", "predicted_label", "delay_risk_score", "dispatch_alert"];
    const rows = triage.ranked_routes.map((r) => [
      r.rank,
      r.row_id,
      triage.mode,
      r.predicted_label,
      r.delay_risk_score,
      r.dispatch_alert,
    ]);
    const csv = [headers.join(","), ...rows.map((x) => x.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `route_delay_triage_${triage.mode}_top${triage.alert_budget_pct}pct.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeReportRows = analytics?.csv_reports?.[selectedReport] || [];
  const activeReportCols = activeReportRows.length > 0 ? Object.keys(activeReportRows[0]) : [];

  return (
    <div className="min-h-screen bg-canvas text-slate-100">
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/40 bg-cyan-500/10 font-mono text-xs font-bold text-cyan-300">
              55
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-semibold tracking-tight text-white">
                  RouteDelay Classifier
                </h1>
                <span className="rounded border border-line bg-elevated px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-300">
                  Static + Nowcast Dual-Champion
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Pre-Dispatch Route Delay Classification & Real-Time Operations Console
              </p>
            </div>
          </div>

          <nav className="flex items-center gap-1 rounded-lg border border-line bg-surface p-1 text-xs">
            <button
              type="button"
              onClick={() => setTab("simulator")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                tab === "simulator"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Sliders className="h-3.5 w-3.5 text-cyan-400" />
              Dual-Mode Simulator
            </button>
            <button
              type="button"
              onClick={() => setTab("queue")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                tab === "queue"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Layers className="h-3.5 w-3.5 text-amber-400" />
              Dispatch Triage Queue ({triage?.total_routes ?? 0})
            </button>
            <button
              type="button"
              onClick={() => setTab("audit")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition ${
                tab === "audit"
                  ? "bg-elevated text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5 text-emerald-400" />
              Model & Report Audit
            </button>
          </nav>

          <div className="flex items-center gap-2 font-mono text-[11px]">
            <span
              className={`h-2 w-2 rounded-full ${
                health?.model_loaded ? "bg-emerald-400" : "bg-rose-500"
              }`}
            />
            <span className="text-slate-300">
              {loadingInit
                ? "CONNECTING..."
                : health?.model_loaded
                  ? `MODELS: ${health.available_modes.map((m) => m.toUpperCase()).join(" + ")}`
                  : "API OFFLINE"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-5 py-5 space-y-5">
        {error && (
          <div className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
            <div>
              <p className="font-semibold">Inference Service Error</p>
              <p className="mt-0.5 text-rose-300/90">{error}</p>
            </div>
          </div>
        )}

        {tab === "simulator" && (
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            {/* Left: Dynamic Schema-Driven Feature Controls */}
            <div className="xl:col-span-7 rounded-xl border border-line bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    Contract-Driven Feature Controls (models/feature_spec.json)
                  </p>
                  <h2 className="text-sm font-semibold text-white">
                    Active Feature Vector ({activeFields.length} Inputs)
                  </h2>
                </div>
                <div className="inline-flex rounded-lg border border-line bg-canvas p-0.5 text-xs">
                  {(schema?.available_modes || ["nowcast", "static"]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setMode(m as ModelMode);
                        reloadQueue(m as ModelMode, alertBudgetPct);
                      }}
                      className={`rounded-md px-3 py-1 font-mono uppercase transition ${
                        mode === m
                          ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/40"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-h-[540px] overflow-y-auto pr-1">
                {activeFields.map((f) => {
                  const val = featureValues[f.name] ?? f.default;
                  return (
                    <div
                      key={f.name}
                      className="rounded-lg border border-line bg-canvas p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-slate-300 truncate" title={f.name}>
                          {f.name}
                        </span>
                        <span className="text-cyan-300 font-semibold tabular-nums">
                          {String(val)}
                        </span>
                      </div>
                      {f.type === "categorical" && f.options.length > 0 ? (
                        <select
                          value={String(val)}
                          onChange={(e) =>
                            setFeatureValues((prev) => ({
                              ...prev,
                              [f.name]: e.target.value,
                            }))
                          }
                          className="w-full rounded border border-line bg-elevated px-2 py-1.5 font-mono text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
                        >
                          {f.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min={f.min ?? 0}
                            max={f.max ?? 100}
                            step={
                              f.min !== null && f.max !== null && f.max - f.min <= 2
                                ? 0.05
                                : 1
                            }
                            value={Number(val) || 0}
                            onChange={(e) =>
                              setFeatureValues((prev) => ({
                                ...prev,
                                [f.name]: Number(e.target.value),
                              }))
                            }
                            className="flex-1 cursor-pointer"
                          />
                          <input
                            type="number"
                            value={Number(val) || 0}
                            onChange={(e) =>
                              setFeatureValues((prev) => ({
                                ...prev,
                                [f.name]: Number(e.target.value),
                              }))
                            }
                            className="w-20 rounded border border-line bg-elevated px-2 py-1 font-mono text-xs text-slate-100 tabular-nums"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Live Dual-Champion Comparison & Class Probabilities */}
            <div className="xl:col-span-5 space-y-4">
              <div className="rounded-xl border border-line bg-surface p-5">
                <div className="flex items-center justify-between font-mono text-[11px] text-slate-400">
                  <span className="uppercase">Active Mode: {mode}</span>
                  <span className="inline-flex items-center gap-1">
                    <Activity className="h-3 w-3 text-cyan-400" />
                    {loadingScore
                      ? "Scoring..."
                      : activePred
                        ? `${activePred.inference_ms.toFixed(2)} ms`
                        : "Idle"}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between border-b border-line pb-4">
                  <div>
                    <p className="font-mono text-4xl font-semibold tabular-nums text-white">
                      {activePred ? `${(activePred.delay_risk_score * 100).toFixed(2)}%` : "--"}
                    </p>
                    <p className="mt-1 font-mono text-xs text-slate-400">
                      Predicted Class:{" "}
                      <span className="text-cyan-300 font-semibold">
                        {activePred?.predicted_label ?? "--"}
                      </span>
                    </p>
                  </div>
                  <span className="rounded-md border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-xs font-semibold text-cyan-200">
                    {activePred ? `${activePred.feature_count} FEATURES` : "WAITING"}
                  </span>
                </div>

                {/* Side-by-side Static vs Nowcast Delta */}
                <div className="mt-4 rounded-lg border border-line bg-canvas p-3.5 space-y-2 font-mono text-xs">
                  <div className="flex items-center gap-1.5 text-[11px] uppercase text-slate-400">
                    <GitCompare className="h-3.5 w-3.5 text-cyan-400" />
                    Static vs Nowcast Side-by-Side Comparison
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <div className="rounded border border-line bg-surface p-2.5">
                      <p className="text-[10px] text-slate-500">STATIC</p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-200 tabular-nums">
                        {compareResult?.comparison?.static
                          ? `${(compareResult.comparison.static.delay_risk_score * 100).toFixed(2)}%`
                          : "n/a"}
                      </p>
                    </div>
                    <div className="rounded border border-line bg-surface p-2.5">
                      <p className="text-[10px] text-slate-500">NOWCAST</p>
                      <p className="mt-0.5 text-sm font-semibold text-cyan-300 tabular-nums">
                        {compareResult?.comparison?.nowcast
                          ? `${(compareResult.comparison.nowcast.delay_risk_score * 100).toFixed(2)}%`
                          : "n/a"}
                      </p>
                    </div>
                    <div className="rounded border border-line bg-surface p-2.5">
                      <p className="text-[10px] text-slate-500">DELTA</p>
                      <p className="mt-0.5 text-sm font-semibold text-amber-300 tabular-nums">
                        {compareResult?.nowcast_minus_static_risk !== null &&
                        compareResult?.nowcast_minus_static_risk !== undefined
                          ? `${compareResult.nowcast_minus_static_risk >= 0 ? "+" : ""}${(
                              compareResult.nowcast_minus_static_risk * 100
                            ).toFixed(2)}%`
                          : "n/a"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Class Probability Breakdown Chart */}
              <div className="rounded-xl border border-line bg-surface p-5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                  Class Probability Distribution
                </p>
                <div className="mt-3 h-52 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={probChartData} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                      <XAxis
                        dataKey="label"
                        stroke="#94A3B8"
                        tick={{ fontSize: 11, fontFamily: "JetBrains Mono" }}
                      />
                      <YAxis
                        stroke="#64748B"
                        domain={[0, 100]}
                        tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }}
                        tickFormatter={(v: number) => `${v}%`}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0E141D",
                          borderColor: "#222E3F",
                          borderRadius: "8px",
                          fontFamily: "JetBrains Mono, monospace",
                          fontSize: "11px",
                        }}
                        formatter={(v: number | string) => [`${v}%`, "Probability"]}
                      />
                      <Bar dataKey="pct" radius={[4, 4, 0, 0]} fill="#06B6D4" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "queue" && (
          <div className="space-y-5">
            <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase text-slate-400">
                    Dispatch Priority Queue ({mode.toUpperCase()} Champion)
                  </p>
                  <h2 className="text-base font-semibold text-white">
                    Capacity-Budgeted Route Delay Triage
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => reloadQueue(mode, alertBudgetPct)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-elevated px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Reload Sample Batch
                  </button>
                  <button
                    type="button"
                    onClick={exportQueueCsv}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 items-center">
                <div className="lg:col-span-5 rounded-lg border border-line bg-canvas p-4 space-y-2">
                  <div className="flex justify-between font-mono text-xs">
                    <span className="text-slate-400 uppercase">Alert Capacity Budget</span>
                    <span className="text-cyan-300 font-semibold">Top {alertBudgetPct}%</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={50}
                    step={5}
                    value={alertBudgetPct}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setAlertBudgetPct(next);
                      reloadQueue(mode, next);
                    }}
                    className="w-full cursor-pointer"
                  />
                </div>
                <div className="lg:col-span-7 grid grid-cols-3 gap-3 font-mono">
                  <div className="rounded-lg border border-line bg-canvas p-3">
                    <p className="text-[10px] uppercase text-slate-500">Alerted Routes</p>
                    <p className="mt-1 text-xl font-semibold text-amber-300 tabular-nums">
                      {triage ? `${triage.alert_count} / ${triage.total_routes}` : "--"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line bg-canvas p-3">
                    <p className="text-[10px] uppercase text-slate-500">Cutoff Score</p>
                    <p className="mt-1 text-xl font-semibold text-cyan-300 tabular-nums">
                      {triage ? `${(triage.cutoff_risk_score * 100).toFixed(2)}%` : "--"}
                    </p>
                  </div>
                  <div className="rounded-lg border border-line bg-canvas p-3">
                    <p className="text-[10px] uppercase text-slate-500">Batch Latency</p>
                    <p className="mt-1 text-xl font-semibold text-slate-100 tabular-nums">
                      {triage ? `${triage.inference_ms.toFixed(2)} ms` : "--"}
                    </p>
                  </div>
                </div>
              </div>

              {queueChartData.length > 0 && (
                <div className="h-48 w-full rounded-lg border border-line bg-canvas p-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={queueChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                      <XAxis dataKey="id" stroke="#64748B" tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }} />
                      <YAxis stroke="#64748B" tick={{ fontSize: 10, fontFamily: "JetBrains Mono" }} tickFormatter={(v: number) => `${v}%`} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#0E141D",
                          borderColor: "#222E3F",
                          borderRadius: "8px",
                          fontFamily: "JetBrains Mono, monospace",
                          fontSize: "11px",
                        }}
                      />
                      <Bar dataKey="pct" radius={[3, 3, 0, 0]}>
                        {queueChartData.map((entry, idx) => (
                          <Cell key={`bar-${idx}`} fill={entry.alert ? "#F59E0B" : "#334155"} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-line bg-surface overflow-x-auto">
              <table className="w-full text-left font-mono text-xs tabular-nums">
                <thead className="border-b border-line bg-canvas text-[11px] uppercase text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Route ID</th>
                    <th className="px-4 py-3">Predicted Class</th>
                    <th className="px-4 py-3 text-right">Delay Risk</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {(triage?.ranked_routes || []).map((r) => (
                    <tr key={r.row_id} className={r.dispatch_alert ? "bg-amber-500/10" : ""}>
                      <td className="px-4 py-2.5 text-slate-400">#{r.rank}</td>
                      <td className="px-4 py-2.5 text-slate-100 font-semibold">{r.row_id}</td>
                      <td className="px-4 py-2.5 text-cyan-300">{r.predicted_label}</td>
                      <td className="px-4 py-2.5 text-right font-semibold text-amber-300">
                        {(r.delay_risk_score * 100).toFixed(2)}%
                      </td>
                      <td className="px-4 py-2.5">
                        {r.dispatch_alert ? (
                          <span className="rounded border border-amber-500/40 bg-amber-500/20 px-2 py-0.5 text-[10px] text-amber-200">
                            DISPATCH ALERT
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">MONITOR</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "audit" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase text-slate-400">
                    Verified Experiment Reports (reports/*.csv)
                  </p>
                  <h2 className="text-base font-semibold text-white">
                    Live Artifact & Evaluation Inspector
                  </h2>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {Object.keys(analytics?.csv_reports || {}).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setSelectedReport(name)}
                      className={`rounded border px-2.5 py-1 font-mono text-[11px] transition ${
                        selectedReport === name
                          ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                          : "border-line bg-canvas text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {name}.csv
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 overflow-x-auto rounded-lg border border-line bg-canvas">
                {activeReportRows.length === 0 ? (
                  <p className="p-5 font-mono text-xs text-slate-500">
                    No CSV report rows available.
                  </p>
                ) : (
                  <table className="w-full text-left font-mono text-xs tabular-nums">
                    <thead className="border-b border-line text-[10px] uppercase text-slate-400">
                      <tr>
                        {activeReportCols.map((col) => (
                          <th key={col} className="px-3 py-2.5 whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {activeReportRows.slice(0, 30).map((row, idx) => (
                        <tr key={idx} className="hover:bg-elevated/60">
                          {activeReportCols.map((col) => (
                            <td key={col} className="px-3 py-2 text-slate-200 whitespace-nowrap">
                              {row[col] === null || row[col] === undefined ? "—" : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
