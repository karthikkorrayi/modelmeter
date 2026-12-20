
import { useState } from "react";
import "./App.css";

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

function App() {
  const [workload, setWorkload] = useState<Workload>(initialWorkload);
  const [workloads, setWorkloads] = useState<Workload[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(
    field: keyof Workload,
    value: string | number
  ) {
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
      const response = await fetch("/api/workloads/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workload),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          JSON.stringify(result.errors?.fieldErrors ?? result)
        );
        return;
      }

      setWorkloads((previous) => [...previous, result.workload]);
      setMessage("Workload added successfully!");
      setWorkload(initialWorkload);
    } catch {
      setError("Unable to connect to the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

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
                {["chat", "classification", "summarization",
                  "extraction", "coding", "rag", "agentic"].map((item) => (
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
                onChange={(e) => updateField("monthlyRequests", Number(e.target.value))}
              />
            </label>

            <label>
              Average input tokens / request
              <input
                type="number"
                min="0"
                required
                value={workload.avgInputTokens}
                onChange={(e) => updateField("avgInputTokens", Number(e.target.value))}
              />
            </label>

            <label>
              Average output tokens / request
              <input
                type="number"
                min="0"
                required
                value={workload.avgOutputTokens}
                onChange={(e) => updateField("avgOutputTokens", Number(e.target.value))}
              />
            </label>

            <label>
              Repeated prefix (%)
              <input
                type="number"
                min="0"
                max="100"
                value={workload.repeatedPrefixPercentage}
                onChange={(e) => updateField("repeatedPrefixPercentage", Number(e.target.value))}
              />
            </label>

            <label>
              Batch eligible (%)
              <input
                type="number"
                min="0"
                max="100"
                value={workload.batchEligiblePercentage}
                onChange={(e) => updateField("batchEligiblePercentage", Number(e.target.value))}
              />
            </label>

            <label>
              Quality requirement
              <select
                value={workload.qualityRequirement}
                onChange={(e) => updateField("qualityRequirement", e.target.value)}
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
          workloads.map((item, index) => (
            <div className="workload-item" key={`${item.name}-${index}`}>
              <div>
                <strong>{item.name}</strong>
                <p>{item.provider} · {item.modelId} · {item.taskType}</p>
              </div>
              <span>{item.monthlyRequests.toLocaleString()} requests/mo</span>
            </div>
          ))
        )}
      </section>
    </main>
  );
}

export default App;