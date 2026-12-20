import { workloadSchema } from "./schemas/workload.schema.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    message: "ModelMeter API is running"
  });
});

app.post("/api/workloads/validate", (req, res) => {
  const result = workloadSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      errors: result.error.flatten(),
    });
  }

  return res.status(200).json({
    success: true,
    message: "Workload validated successfully",
    workload: result.data,
  });
});

app.listen(PORT, () => {
  console.log(`ModelMeter API running at http://localhost:${PORT}`);
});
