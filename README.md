# ComputeEcon MCP Server (`compute-econ-mcp`)

Give any AI coding or FinOps agent deterministic **GPU VRAM physics** (Dense, MoE, GQA & DeepSeek MLA), **roofline latency modeling**, and **Self-Host vs. Serverless API break-even math**.

- **Interactive Web Lab:** https://compute-econ.pages.dev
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
- `list_models` — List supported Dense & MoE LLM architectures (Llama, Qwen, DeepSeek-V3/R1, Mistral, Mixtral, Gemma).
- `calculate_vram` — Exact VRAM breakdown (weights, GQA/MLA KV-cache, activations, CUDA/NCCL overhead).
- `optimize_deployment` — Ranked cloud GPU (RTX 4090/5090, L40S, A100, H100, H200, MI300X, B200, B300) & serverless API matrix with exact SLA & cost telemetry.
- `analyze_breakeven` — Closed-form daily-request crossover solver comparing dedicated GPUs vs. serverless APIs.
