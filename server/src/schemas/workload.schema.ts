
import { z } from "zod";

export const taskTypes = [
  "chat",
  "classification",
  "summarization",
  "extraction",
  "coding", 
  "rag",
  "agentic",
] as const;

export const qualityRequirements = [
  "basic",
  "standard",
  "high",
] as const;

export const workloadSchema = z.object({
  name: z.string().trim().min(1, "Workload name is required").max(100),

  taskType: z.enum(taskTypes),

  provider: z.string().trim().min(1, "Provider is required"),

  modelId: z.string().trim().min(1, "Model ID is required"),

  monthlyRequests: z.number()
    .int()
    .positive()
    .max(1_000_000_000),

  avgInputTokens: z.number()
    .int()
    .nonnegative()
    .max(10_000_000),

  avgOutputTokens: z.number()
    .int()
    .nonnegative()
    .max(10_000_000),

  repeatedPrefixPercentage: z.number()
    .min(0)
    .max(100)
    .default(0),

  estimatedCacheHitRatePercentage: z.number()
    .min(0)
    .max(100)
    .default(80),

  batchEligiblePercentage: z.number()
    .min(0)
    .max(100)
    .default(0),

  qualityRequirement: z.enum(qualityRequirements),
});

export type Workload = z.infer<typeof workloadSchema>;
