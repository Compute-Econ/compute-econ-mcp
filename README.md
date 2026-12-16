# ComputeEcon MCP Server

[![ComputeEcon Live GPU Price](https://api.computeecon.com/v1/badge?model=llama-3.3-70b&quant=fp8)](https://computeecon.com/models/llama-3.3-70b/)

**Cheapest way to run an LLM:** deterministic GPU VRAM fit (weights + GQA/MLA KV-cache), self-host vs. serverless API break-even, 24-hour Hybrid Baseline GPU + API overflow split, 1-click `vLLM`/`SGLang` deploy commands, and a daily-verified cloud GPU & LLM API price index.

> **Example verdict (`Mistral Large 2 123B`, FP8, 40k req/day):**
> Pure API `$14,600/mo` vs. Pure GPU `$6,979/mo` vs. **Hybrid Split `$6,446/mo`** (saves **$174,649/yr** vs. closed frontier APIs).
> Explore live at **https://computeecon.com** · Live Price Index: **https://computeecon.com/index/**

---

## 1-Click Remote Connect (No API Key, No Node.js Required)

Hosted Streamable-HTTP MCP URL (free keyless tier, IP rate-limited):
```text
https://api.computeecon.com/mcp
```

- **Claude.ai / ChatGPT:** Settings -> Connectors / MCP Servers -> Add Custom Remote MCP -> paste `https://api.computeecon.com/mcp`
- **Claude Code:**
  ```bash
  claude mcp add --transport http computeecon https://api.computeecon.com/mcp
  ```
- **Cursor / Windsurf / VS Code (`mcp.json`):**
  ```json
  {
    "mcpServers": {
      "computeecon": {
        "url": "https://api.computeecon.com/mcp"
      }
    }
  }
  ```

---

## AI GPU & LLM Cost Guardrail (Agent Skill & `.cursorrules`)

Want Claude Code, Cursor, Windsurf, or Codex to automatically verify GPU VRAM fit and live cloud/API prices before writing `vllm serve`, `SGLang`, or `docker-compose.yml` configs?

- **Agent Skill (`SKILL.md`):** [`skills/ai-gpu-cost-guardrail/SKILL.md`](./skills/ai-gpu-cost-guardrail/SKILL.md)
- **Drop-in `.cursorrules` / `CLAUDE.md`:** [`.cursorrules.example`](./.cursorrules.example)

Quick install for Claude Code / Cursor:
```bash
# 1. Connect the keyless remote MCP server
claude mcp add --transport http computeecon https://api.computeecon.com/mcp

# 2. Copy the guardrail skill into your project or ~/.claude/skills/
curl -fsSL https://raw.githubusercontent.com/Compute-Econ/compute-econ-mcp/main/skills/ai-gpu-cost-guardrail/SKILL.md \
  -o .claude/skills/ai-gpu-cost-guardrail/SKILL.md --create-dirs
```

---

## Live Coverage & Status
- **20 open-weight LLMs** (including `DeepSeek-V4.1-Flash` 763B MoE, `DeepSeek-V3/R1`, `Llama 4`, `Llama 3.3 70B`, `Qwen3 235B`, `Mistral Large 2`, `Inkling 2 Mini`)
- **20 cloud GPU tiers** (NVIDIA B300 288GB, B200, H200, H100, AMD MI300X, L40S, RTX 5090/4090) & **25 serverless LLM API offers**, synced daily
- **Live Health & Last Sync Timestamp:** `GET https://api.computeecon.com/v1/health`

## Available Tools (6)
1. `list_models` - All supported LLM architectures, MoE active params, attention type (GQA/MLA), max context
2. `calculate_vram` - Exact VRAM breakdown (weights, KV cache, activations, runtime overhead) in GiB
3. `optimize_deployment` - Ranked cloud GPUs & serverless APIs by monthly cost + break-even + `vllm serve` command
4. `optimize_hybrid` - Optimal 24-hour Baseline GPU + daytime API overflow split
5. `analyze_breakeven` - Exact daily request crossover where self-hosting beats pay-per-token APIs
6. `get_market_index` - Daily-verified cloud GPU hourly floors & serverless LLM API token floors

---

## Local `npx` Alternative (Optional)
For local stdio clients or higher rate limits with a [RapidAPI key](https://rapidapi.com/TLILIMansour/api/computeecon-ai-gpu-llm-economics):
```json
{
  "mcpServers": {
    "computeecon": {
      "command": "npx",
      "args": ["-y", "compute-econ-mcp"],
      "env": {
        "RAPIDAPI_KEY": "OPTIONAL_FOR_HIGHER_LIMITS"
      }
    }
  }
}
```

## Links
- **Interactive Web Lab:** https://computeecon.com
- **Daily AI Compute Price Index:** https://computeecon.com/index/
- **Python SDK:** `pip install computeecon`
- **GitHub Action:** `Compute-Econ/compute-econ-action@v1.1.0`
- **n8n Community Node:** `n8n-nodes-computeecon`
- **Contact:** `contact@computeecon.com`
