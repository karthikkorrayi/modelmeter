
import { useState } from "react";
import "./App.css";

const API_BASE_URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

type Workload = {
  name: string;
  taskType: string;
  provider: string;
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  repeatedPrefixPercentage: number;
  batchEligiblePercentage: number;
  qualityRequirement: string;
};

type OptimizationStage = Record<string, unknown>;

type OptimizationResult = {
  currency: string;
  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;
  totalMonthlySavings: number;
  savingsPercentage: number;
  selectedModelStrategy: string;
  stages: OptimizationStage[];
  assumptions: string[];
  strategy: string;
  savings: number;
  remainingCost: number;
  description: string;
};

const initialWorkload: Workload = {
  name: "",
  taskType: "chat",
  provider: "openai",
  modelId: "",
  monthlyRequests: 100000,
  avgInputTokens: 1200,
  avgOutputTokens: 400,
  repeatedPrefixPercentage: 0,
  batchEligiblePercentage: 0,
  qualityRequirement: "standard",
};

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function formatCurrency(value: number) {
  return currencyFormatter.format(value);
}

function getStageLabel(stage: OptimizationStage) {
  return String(
    stage.name ?? stage.stage ?? stage.strategy ?? "Optimization stage"
  ).replaceAll("-", " ");
}

function getStageSavings(stage: OptimizationStage) {
  return Number(
    stage.savings ?? stage.monthlySavings ?? stage.savingsAmount ?? 0
  );
}

function App() {
  const [workload, setWorkload] = useState<Workload>(initialWorkload);
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<OptimizationResult | null>(null);

  function updateField(field: keyof Workload, value: string | number) {
    setWorkload((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const response =await fetch(`${API_BASE_URL}/api/workloads/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(JSON.stringify(result.errors?.fieldErrors ?? result));
        return;
      }

      setWorkloads((previous) => [...previous, result.workload]);
      setAnalysis(null);
      setMessage("Workload added successfully!");
      setWorkload(initialWorkload);
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAnalyze() {
    setAnalyzing(true);
    setError("");
    setMessage("");
    setAnalysis(null);

    try {
      const response = await fetch(`${API_BASE_URL}/api/optimize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workloads }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.error ??
          result.message ??
          JSON.stringify(result.errors ?? result)
        );
        return;
      }

      if (!result.optimization) {
        setError("The server response did not contain optimization results.");
        return;
      }

      setAnalysis(result.optimization);
      setMessage("Workload analysis completed successfully.");
    } catch {
      setError("Unable to analyze workloads. Check your server connection.");
    } finally {
      setAnalyzing(false);
    }
  }

  const baseline = analysis?.baselineMonthlyCost ?? 0;
  const optimized = analysis?.optimizedMonthlyCost ?? 0;
  const baselineBarWidth = baseline > 0 ? 100 : 0;
  const optimizedBarWidth =
    baseline > 0 ? Math.max(0, (optimized / baseline) * 100) : 0;

  return (
    <main className="app">
      <header className="header">
        <div className="brand">ModelMeter</div>
        <span className="header-label">LLM Cost Optimization</span>
      </header>

      <section className="intro">
        <p className="eyebrow">WORKLOAD MANAGEMENT</p>
        <h1>Understand your AI workloads.</h1>
        <p>
          Add your LLM workloads to start identifying opportunities
          to reduce API costs.
        </p>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Add a workload</h2>
            <p>Provide the usage details for one AI workload.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <label>
              Workload name
              <input
                required
                value={workload.name}
                onChange={(e) => updateField("name", e.target.value)}
                placeholder="Customer Support Chat"
              />
            </label>

            <label>
              Task type
              <select
                value={workload.taskType}
                onChange={(e) => updateField("taskType", e.target.value)}
              >
                {[
                  "chat",
                  "classification",
                  "summarization",
                  "extraction",
                  "coding",
                  "rag",
                  "agentic",
                ].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </label>

            <label>
              Provider
              <select
                value={workload.provider}
                onChange={(e) => updateField("provider", e.target.value)}
              >
                <option value="openai">OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="google">Google</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label>
              Model ID
              <input
                required
                value={workload.modelId}
                onChange={(e) => updateField("modelId", e.target.value)}
                placeholder="Enter your model ID"
              />
            </label>

            <label>
              Monthly requests
              <input
                type="number"
                min="1"
                required
                value={workload.monthlyRequests}
                onChange={(e) =>
                  updateField("monthlyRequests", Number(e.target.value))
                }
              />
            </label>

            <label>
              Average input tokens / request
              <input
                type="number"
                min="0"
                required
                value={workload.avgInputTokens}
                onChange={(e) =>
                  updateField("avgInputTokens", Number(e.target.value))
                }
              />
            </label>

            <label>
              Average output tokens / request
              <input
                type="number"
                min="0"
                required
                value={workload.avgOutputTokens}
                onChange={(e) =>
                  updateField("avgOutputTokens", Number(e.target.value))
                }
              />
            </label>

            <label>
              Repeated prefix (%)
              <input
                type="number"
                min="0"
                max="100"
                value={workload.repeatedPrefixPercentage}
                onChange={(e) =>
                  updateField("repeatedPrefixPercentage", Number(e.target.value))
                }
              />
            </label>

            <label>
              Batch eligible (%)
              <input
                type="number"
                min="0"
                max="100"
                value={workload.batchEligiblePercentage}
                onChange={(e) =>
                  updateField("batchEligiblePercentage", Number(e.target.value))
                }
              />
            </label>

            <label>
              Quality requirement
              <select
                value={workload.qualityRequirement}
                onChange={(e) =>
                  updateField("qualityRequirement", e.target.value)
                }
              >
                <option value="basic">Basic</option>
                <option value="standard">Standard</option>
                <option value="high">High</option>
              </select>
            </label>
          </div>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          <button type="submit" disabled={loading}>
            {loading ? "Validating..." : "Add workload"}
          </button>
        </form>
      </section>

      <section className="panel workload-list">
        <h2>Your workloads ({workloads.length})</h2>

        {workloads.length === 0 ? (
          <p className="empty">No workloads added yet.</p>
        ) : (
          <>
            {workloads.map((item, index) => (
              <div className="workload-item" key={`${item.name}-${index}`}>
                <div>
                  <strong>{item.name}</strong>
                  <p>{item.provider} · {item.modelId} · {item.taskType}</p>
                </div>
                <span>{item.monthlyRequests.toLocaleString()} requests/mo</span>
              </div>
            ))}

            <button
              type="button"
              className="analyze-button"
              onClick={handleAnalyze}
              disabled={analyzing || loading}
            >
              {analyzing ? "Analyzing workloads..." : "Analyze workloads"}
            </button>
          </>
        )}
      </section>

      {analysis && (
        <section className="dashboard">
          <div className="dashboard-heading">
            <p className="eyebrow">OPTIMIZATION REPORT</p>
            <h2>Your potential cost savings</h2>
            <p>
              Estimated monthly costs based on the workloads you provided.
            </p>
          </div>

          <div className="summary-grid">
            <article className="summary-card">
              <p>Baseline monthly cost</p>
              <strong>{formatCurrency(analysis.baselineMonthlyCost)}</strong>
            </article>

            <article className="summary-card">
              <p>Optimized monthly cost</p>
              <strong>{formatCurrency(analysis.optimizedMonthlyCost)}</strong>
            </article>

            <article className="summary-card savings-card">
              <p>Estimated monthly savings</p>
              <strong>{formatCurrency(analysis.totalMonthlySavings)}</strong>
            </article>

            <article className="summary-card savings-card">
              <p>Potential cost reduction</p>
              <strong>{analysis.savingsPercentage.toFixed(1)}%</strong>
            </article>
          </div>

          <section className="panel cost-comparison">
            <h3>Monthly cost comparison</h3>

            <div className="cost-row">
              <div className="cost-label">
                <span>Baseline</span>
                <strong>{formatCurrency(baseline)}</strong>
              </div>
              <div className="bar-track">
                <div
                  className="cost-bar baseline-bar"
                  style={{ width: `${baselineBarWidth}%` }}
                />
              </div>
            </div>

            <div className="cost-row">
              <div className="cost-label">
                <span>After optimization</span>
                <strong>{formatCurrency(optimized)}</strong>
              </div>
              <div className="bar-track">
                <div
                  className="cost-bar optimized-bar"
                  style={{ width: `${optimizedBarWidth}%` }}
                />
              </div>
            </div>
          </section>

          <section className="panel strategy-breakdown">
            <h3>Optimization breakdown</h3>

            {analysis.stages?.length ? (
              analysis.stages.map((stage, index) => (
                <div className="strategy-item" key={`${getStageLabel(stage)}-${index}`}>
                  <div>
                    <strong>{getStageLabel(stage)}</strong>
                    {typeof stage.description === "string" && (
                      <p>{stage.description}</p>
                    )}
                  </div>
                  <strong className="strategy-savings">
                    {formatCurrency(getStageSavings(stage))}
                  </strong>
                </div>
              ))
            ) : (
              <p className="empty">No individual strategy breakdown was returned.</p>
            )}

            <div className="strategy-total">
              <span>Total estimated savings</span>
              <strong>{formatCurrency(analysis.totalMonthlySavings)}</strong>
            </div>
          </section>

          {analysis.assumptions?.length > 0 && (
            <section className="panel assumptions">
              <h3>Assumptions and important notes</h3>
              <ul>
                {analysis.assumptions.map((assumption, index) => (
                  <li key={index}>{assumption}</li>
                ))}
              </ul>
            </section>
          )}

          <p className="report-disclaimer">
            These figures are estimates, not guaranteed provider billing
            outcomes. Actual savings depend on model availability, pricing,
            workload behavior, and provider-specific terms.
          </p>
        </section>
      )}
    </main>
  );
}

export default App;