import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [apiStatus, setApiStatus] = useState("Checking API...");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("API request failed");
        return response.json();
      })
      .then((data) => setApiStatus(data.message))
      .catch(() => setApiStatus("Unable to connect to API"));
  }, []);

  return (
    <main>
      <h1>ModelMeter</h1>
      <p>LLM Cost Optimization Platform</p>
      <p>Backend status: {apiStatus}</p>
    </main>
  );
}

export default App;