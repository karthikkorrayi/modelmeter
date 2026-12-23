import { workloadSchema } from "./schemas/workload.schema.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pricingCatalogue } from "./services/pricing/catalogue.js";
import { calculateTotalCost } from "./services/calculations/costCalculator.js";
import { z } from "zod";
import {
  recommendModelDowngrades,
} from "./services/optimization/modelDowngrade.js";

import {
  calculatePromptCaching,
} from "./services/optimization/promptCaching.js";

import {
  calculateBatchProcessing,
} from "./services/optimization/batchProcessing.js";

import {
  recommendModelRoutes,
} from "./services/optimization/modelRouting.js";

import {
  calculateMeterlineCommittedCapacity,
} from "./services/optimization/meterlineCommittedCapacity.js";


import {
  calculateUnifiedOptimization,
} from "./services/optimization/unifiedOptimization.js";


dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

const calculateRequestSchema = z.object({
  workloads: z.array(workloadSchema).min(1),
});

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

app.get("/api/pricing", (_req, res) => {
  res.json({
    currency: "USD",
    models: pricingCatalogue,
  });
});

app.post("/api/calculate", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = calculateTotalCost(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      calculation: result,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate workload costs",
    });
  }
});

app.post("/api/optimize/model-downgrade", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const recommendations = recommendModelDowngrades(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      strategy: "model-downgrade",
      recommendations,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to generate recommendations",
    });
  }
});

app.post("/api/optimize/prompt-caching", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const recommendations = calculatePromptCaching(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      strategy: "prompt-caching",
      recommendations,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate prompt caching savings",
    });
  }
});

app.post("/api/optimize/batch-processing", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const recommendations = calculateBatchProcessing(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      strategy: "batch-processing",
      recommendations,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate batch processing savings",
    });
  }
});

app.post("/api/optimize/model-routing", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const recommendations = recommendModelRoutes(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      strategy: "model-routing",
      recommendations,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to generate model routing recommendations",
    });
  }
});


const meterlineRequestSchema = z.object({
  eligibleMonthlySpend: z.number().finite().min(0),
});

app.post(
  "/api/optimize/meterline-committed-capacity",
  (req, res) => {
    const validation = meterlineRequestSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        errors: validation.error.flatten(),
      });
    }

    try {
      const recommendation =
        calculateMeterlineCommittedCapacity(
          validation.data.eligibleMonthlySpend
        );

      return res.status(200).json({
        success: true,
        recommendation,
      });
    } catch (error) {
      return res.status(422).json({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to calculate Meterline committed capacity",
      });
    }
  }
);


app.post("/api/optimize", (req, res) => {
  const validation = calculateRequestSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      success: false,
      errors: validation.error.flatten(),
    });
  }

  try {
    const result = calculateUnifiedOptimization(
      validation.data.workloads
    );

    return res.status(200).json({
      success: true,
      optimization: result,
    });
  } catch (error) {
    return res.status(422).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to calculate unified optimization",
    });
  }
});


app.listen(PORT, () => {
  console.log(`ModelMeter API running at http://localhost:${PORT}`);
});
