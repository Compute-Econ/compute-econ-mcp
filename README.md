# ComputeEcon MCP Server (`compute-econ-mcp`)

Give any AI coding or FinOps agent deterministic **GPU VRAM physics** (Dense, MoE, GQA & DeepSeek MLA), **roofline latency modeling**, and **Self-Host vs. Serverless API break-even math**.

- **Interactive Web Lab:** https://computeecon.com
- **Get a Free API Key (100 calls/mo free):** https://rapidapi.com/TLILIMansour/api/computeecon-ai-gpu-llm-economics

## Quick Setup (Claude Desktop, Cursor, Windsurf, Antigravity)

```json
{
  "mcpServers": {
    "compute-econ": {
      "command": "npx",
      "args": ["-y", "compute-econ-mcp"],
      "env": {
        "RAPIDAPI_KEY": "your-rapidapi-key"
      }
    }
  }
}
```

## Available Tools
- `list_models`: List supported Dense & MoE LLM architectures (Llama 4, Qwen3, DeepSeek-V3/R1, Mistral, Mixtral, Gemma 3, gpt-oss-120b).
- `calculate_vram`: Exact VRAM breakdown (weights, GQA/MLA KV-cache, activations, CUDA/NCCL overhead, including Blackwell NVFP4).
- `optimize_deployment`: Ranked cloud GPU (RTX 4090/5090, L40S, A100, H100, H200, MI300X, B200, B300) & serverless API matrix with exact SLA telemetry, Agentic/Reasoning workload physics, and 1-click vLLM/SGLang/Docker deploy configs.
- `analyze_breakeven`: Closed-form daily-request crossover solver comparing dedicated GPUs vs. serverless APIs.
- `optimize_hybrid`: 24-hour diurnal Hybrid Baseline GPU + Serverless API Spike Overflow split solver.
- `get_market_index`: Live AI Compute Price Index benchmark (median $/GPU-hr, $/1M tokens, and self-host crossover benchmarks across all models).
