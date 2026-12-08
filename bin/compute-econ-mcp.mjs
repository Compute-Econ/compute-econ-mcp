#!/usr/bin/env node
/**
 * ComputeEcon Thin-Client MCP Server (stdio JSON-RPC 2.0).
 *
 * Intentionally contains ZERO proprietary pricing data or engine formulas:
 * forwards validated tool calls to your private ComputeEcon Edge API.
 *
 * Environment variables:
 *   COMPUTE_ECON_API_URL  (default: https://api.computeecon.com)
 *   COMPUTE_ECON_API_KEY  (paid API key or RapidAPI key)
 */

import readline from "node:readline";

const RAPIDAPI_SIGNUP_URL =
  "https://rapidapi.com/TLILIMansour/api/computeecon-ai-gpu-llm-economics";
const RAPIDAPI_KEY = (process.env.RAPIDAPI_KEY || "").trim();
const RAPIDAPI_HOST = (
  process.env.RAPIDAPI_HOST || "computeecon-ai-gpu-llm-economics.p.rapidapi.com"
).trim();
const API_BASE = (
  process.env.COMPUTE_ECON_API_URL ||
  (RAPIDAPI_KEY ? `https://${RAPIDAPI_HOST}` : "https://api.computeecon.com")
).replace(/\/+$/, "");
const API_KEY = (process.env.COMPUTE_ECON_API_KEY || "").trim();

const TOOLS = [
  {
    name: "list_models",
    description:
      "List all LLM architectures supported by ComputeEcon (Dense & MoE parameter counts, attention type GQA/MLA, max context).",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "calculate_vram",
    description:
      "Deterministically compute exact VRAM requirements (weights, GQA/MLA KV-cache, activations, CUDA/NCCL overhead) in GiB.",
    inputSchema: {
      type: "object",
      required: ["model_id"],
      properties: {
        model_id: { type: "string", description: "Model ID from list_models (e.g. llama-3.3-70b, deepseek-v3)" },
        quantization: {
          type: "string",
          enum: ["fp32", "fp16", "bf16", "fp8", "int8", "nvfp4", "q8_0", "q6_k", "q4_k_m", "int4_awq"],
          default: "fp8",
        },
        kv_cache_dtype: { type: "string", enum: ["fp16", "bf16", "fp8", "int8"], default: "fp16" },
        seq_len: { type: "integer", minimum: 1, maximum: 262144, default: 8192 },
        concurrency: { type: "integer", minimum: 1, maximum: 512, default: 8 },
        tp_size: { type: "integer", minimum: 1, maximum: 16, default: 1 },
      },
    },
  },
  {
    name: "optimize_deployment",
    description:
      "Rank all feasible self-hosted cloud GPUs and serverless LLM APIs by SLA compliance and monthly cost, plus solve the exact self-host vs. API break-even crossover.",
    inputSchema: {
      type: "object",
      required: ["model_id", "prompt_tokens", "output_tokens", "daily_requests"],
      properties: {
        model_id: { type: "string" },
        prompt_tokens: { type: "integer", minimum: 1 },
        output_tokens: { type: "integer", minimum: 1 },
        daily_requests: { type: "integer", minimum: 1 },
        peak_concurrency: { type: "integer", minimum: 1, default: 8 },
        quantization: {
          type: "string",
          enum: ["fp16", "bf16", "fp8", "nvfp4", "int8", "q6_k", "q4_k_m", "int4_awq"],
          default: "fp8",
        },
        kv_cache_dtype: { type: "string", enum: ["fp16", "fp8"], default: "fp16" },
        cache_hit_rate: { type: "number", minimum: 0, maximum: 0.99, default: 0 },
        target_min_tps_per_user: { type: "number", minimum: 1, default: 20 },
        peak_to_avg_ratio: { type: "number", minimum: 1, default: 2.5 },
        redundancy_factor: { type: "number", minimum: 1, default: 1.0 },
        mlops_overhead_monthly_usd: {
          type: "number",
          minimum: 0,
          maximum: 50000,
          default: 0,
          description: "Optional monthly SRE/MLOps engineering overhead in USD added to self-host TCO",
        },
        reasoning_token_multiplier: { type: "number", minimum: 1, maximum: 15, default: 1 },
        agent_turns: { type: "integer", minimum: 1, maximum: 30, default: 1 },
        agent_tool_tokens_per_turn: { type: "integer", minimum: 0, maximum: 8192, default: 0 },
        enable_prefix_caching: { type: "boolean", default: true },
        allow_multi_node: { type: "boolean", default: false },
        top: { type: "integer", minimum: 1, maximum: 25, default: 8 },
      },
    },
  },
  {
    name: "optimize_hybrid",
    description:
      "Solve the optimal Hybrid Baseline-GPU + Serverless-API Spike Overflow architecture across a 24-hour diurnal curve, plus generate tuned vLLM/SGLang launch commands.",
    inputSchema: {
      type: "object",
      required: ["model_id", "prompt_tokens", "output_tokens", "daily_requests"],
      properties: {
        model_id: { type: "string" },
        prompt_tokens: { type: "integer", minimum: 1 },
        output_tokens: { type: "integer", minimum: 1 },
        daily_requests: { type: "integer", minimum: 1 },
        peak_concurrency: { type: "integer", minimum: 1, default: 8 },
        quantization: { type: "string", default: "fp8" },
        peak_to_avg_ratio: { type: "number", minimum: 1, default: 2.5 },
        mlops_overhead_monthly_usd: { type: "number", minimum: 0, default: 0 },
        reasoning_token_multiplier: { type: "number", minimum: 1, default: 1 },
        agent_turns: { type: "integer", minimum: 1, default: 1 },
        allow_multi_node: { type: "boolean", default: false },
      },
    },
  },
  {
    name: "get_market_index",
    description:
      "Fetch the live ComputeEcon AI Compute Market Price Index (aggregated cloud GPU hourly index across B300/B200/H200/H100/MI300X/RTX 5090 and blended serverless API index).",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: "analyze_breakeven",
    description:
      "Solve the exact daily request volume and monthly tokens where self-hosting GPUs becomes cheaper than serverless LLM APIs.",
    inputSchema: {
      type: "object",
      required: ["model_id", "prompt_tokens", "output_tokens", "daily_requests"],
      properties: {
        model_id: { type: "string" },
        prompt_tokens: { type: "integer", minimum: 1 },
        output_tokens: { type: "integer", minimum: 1 },
        daily_requests: { type: "integer", minimum: 1 },
        peak_concurrency: { type: "integer", minimum: 1, default: 8 },
        quantization: { type: "string", default: "fp8" },
        peak_to_avg_ratio: { type: "number", minimum: 1, default: 2.5 },
        mlops_overhead_monthly_usd: {
          type: "number",
          minimum: 0,
          maximum: 50000,
          default: 0,
          description: "Optional monthly SRE/MLOps engineering overhead in USD added to self-host TCO",
        },
        allow_multi_node: { type: "boolean", default: false },
      },
    },
  },
];

async function callBackend(path, method = "POST", body = null) {
  if (!RAPIDAPI_KEY && !API_KEY && !process.env.COMPUTE_ECON_API_URL) {
    throw new Error(
      `Missing RAPIDAPI_KEY environment variable. Get a free API key (100 calls/mo, instant activation) at ${RAPIDAPI_SIGNUP_URL} and set RAPIDAPI_KEY in your MCP server config.`
    );
  }
  const headers = { "Content-Type": "application/json" };
  if (RAPIDAPI_KEY && !process.env.COMPUTE_ECON_API_URL) {
    headers["X-RapidAPI-Key"] = RAPIDAPI_KEY;
    headers["X-RapidAPI-Host"] = RAPIDAPI_HOST;
  } else if (API_KEY) {
    headers["Authorization"] = `Bearer ${API_KEY}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) {
    const hint =
      res.status === 401 || res.status === 403
        ? ` Check your RAPIDAPI_KEY or subscribe free (100 calls/mo) at ${RAPIDAPI_SIGNUP_URL}.`
        : "";
    throw new Error(`ComputeEcon API HTTP ${res.status}: ${text}${hint}`);
  }
  return JSON.parse(text);
}

async function handleToolCall(name, args = {}) {
  switch (name) {
    case "list_models":
      return await callBackend("/v1/models", "GET");
    case "calculate_vram":
      return await callBackend("/v1/calc/vram", "POST", args);
    case "optimize_deployment":
      return await callBackend("/v1/optimize/deployment", "POST", args);
    case "optimize_hybrid":
      return await callBackend("/v1/optimize/hybrid", "POST", args);
    case "get_market_index":
      return await callBackend("/v1/market/index", "GET");
    case "analyze_breakeven":
      return await callBackend("/v1/breakeven", "POST", args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }

  const { id, method, params } = req;
  if (method === "notifications/initialized") return;

  try {
    if (method === "initialize") {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "compute-econ-mcp", version: "0.1.2" },
        },
      });
      return;
    }

    if (method === "tools/list") {
      send({ jsonrpc: "2.0", id, result: { tools: TOOLS } });
      return;
    }

    if (method === "tools/call") {
      const data = await handleToolCall(params?.name, params?.arguments ?? {});
      send({
        jsonrpc: "2.0",
        id,
        result: {
          content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
        },
      });
      return;
    }

    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        error: { code: -32601, message: `Method not found: ${method}` },
      });
    }
  } catch (err) {
    if (id !== undefined) {
      send({
        jsonrpc: "2.0",
        id,
        result: {
          isError: true,
          content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }],
        },
      });
    }
  }
});
