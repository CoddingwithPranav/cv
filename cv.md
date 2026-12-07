# Pranav Mishra
**AI Agent Engineer | Full-Stack TypeScript Developer**
Kathmandu, Nepal (UTC+5:45), open to remote · +977-9813393593 · pranavmishra632@gmail.com · github.com/CoddingwithPranav · https://pranav.zivochat.xyz/

## Summary
AI Engineer and Full-Stack TypeScript Developer with 4+ years of experience, building agentic AI systems that run unattended, 24/7: LLM agents with tool calling, multi-agent and subagent orchestration, RAG with vector memory, MCP servers and clients, sandboxed coding agents (Claude Code, Codex) and human-in-the-loop guardrails. Ships the whole stack: agent loop, queues and scheduler, Next.js dashboard, React Native app and Docker deployment, with tests and written architecture decisions (ADRs).

## Experience
### Software Developer (AI Agents) — Proshore, Kathmandu · Aug 2024 – Present
- AI agent framework: designed an agentic skill-and-instruction framework (reusable skills, task execution, configurable agent behaviour) adopted across the team's AI tooling.
- Upfront Designer: AI Chrome/Firefox extension for live DOM selection, context management and real-time AI component generation (GitHub OAuth Device Flow, Copilot HTTP API, prompt engineering).
- AI mockup generator: prompt-template workflows that turn a selected UI component into improved HTML, with multiple variations and live DOM replacement.
- MCP integration: configured Chrome and Azure Model Context Protocol (MCP) servers to extend agent capabilities; NgRx state management and WebSocket notifications in Angular.

### Full-Stack Developer — Logiclync, Kathmandu · Feb 2022 – Aug 2024
- Built and tested production web apps in Angular, React and Next.js from Figma designs.
- REST APIs and CRUD services with Node.js, Express, Prisma and PostgreSQL; WebSocket real-time analytics dashboards.

## Agentic AI Projects
### Nova — Self-Hosted AI Agent & Workflow Automation Platform · Aug 2026 – Present
Stack: TypeScript, Next.js 16, NestJS 11, BullMQ, Redis, PostgreSQL + pgvector, Prisma, Python/FastAPI, React Native, Docker. Code and design decisions: https://pranav.zivochat.xyz/#nova
- Planning agent turns a plain-English request into a validated workflow graph (DAG): reads a live tool manifest, validates with the visual editor's validator, repairs its own errors, hands off to the orchestrator.
- Streaming tool-calling agent loop as a pure async generator (SSE), tested for runaway calls, mid-chain tool errors, declined confirmations and aborts.
- RAG and long-term memory: structure-aware chunking, on-device embeddings (bge-small, ONNX, 384-dim), pgvector HNSW cosine search with a distance cut-off; auto re-embeds when tools change.
- MCP client (remote HTTP, OAuth, SSRF-guarded) with per-tool off/ask/auto permission policies; human-in-the-loop approval cards show cost before any spend, publish or delete.
- One Zod-typed tool definition generates the form, workflow node, API and retries for 120+ tools; DAG orchestrator with parallel fan-out, approvals, webhook/cron triggers and exactly-once schedules (compare-and-swap).
- Multi-provider LLM routing (Gemini, Groq, Cloudflare Workers AI, OpenAI-compatible) with a free/paid gate; atomic Redis Lua reservation of VRAM/RAM before jobs queue; Claude Code and Codex in throwaway Docker sandboxes with an encrypted credential vault.
- Self-hosted, running 24/7 on Oracle Cloud (Nginx, metrics, structured logs); Vitest unit + integration tests; an ADR for each major design decision.

### super-claude — Goal-Driven Autonomous Agent Runtime on Claude Code · Nov 2026 – Present
Stack: Go, SQLite, Claude Code (headless), Agent Skills, subagents, Python/FastAPI, Playwright. Details: https://pranav.zivochat.xyz/#super-claude
- Go daemon and CLI ("sc") turn a goal into a plan and scheduled tasks; each task wakes a fresh headless Claude Code session (cron, dependencies, concurrency lanes, retries, catch-up, full transcripts).
- Self-improving store of 97 Agent Skills: a skill is proven only with evidence (output, contact sheet, score.json); agents log LEARNINGS, rewrite memory and create skills; parallel subagents for sourcing and fact-checks.
- Browser-automation gateway (FastAPI + Playwright) with OpenAI-compatible endpoints; async inbox for questions; goal-level policy gates every public action.

### Other projects
- CodeXVibe: agents turn natural language into full Next.js apps (E2B sandboxes, Inngest, tRPC, Next.js 15).
- 2D Pixel Metaverse: real-time multiplayer world (WebSockets, React, Express, Prisma, PostgreSQL, Docker).
- WebRTC video calling with a custom signalling server and SFU.
- Home lab: Docker Swarm, Cloudflare Tunnels, SSH automation, Prometheus/Grafana.
- Bulk email platform: CSV/XLSX import, scheduling, delivery tracking, payments.

## Skills
- Agentic AI: AI agents, tool/function calling, multi-agent systems, subagents, MCP (servers + clients), Claude Code, Agent Skills, Codex, human-in-the-loop, agent memory, prompt engineering, structured outputs, streaming
- LLMs & RAG: RAG pipelines, chunking, embeddings (ONNX, Transformers.js), pgvector, HNSW, semantic search; Anthropic, OpenAI, Gemini, Groq APIs; model routing, cost controls
- Languages: TypeScript, JavaScript, Python, Go, SQL, Bash
- Frameworks: React 19, Next.js 16, Angular, React Native/Expo, Node.js, NestJS, Express, tRPC, FastAPI, NgRx, Tailwind, TanStack Query, React Flow
- Data & DevOps: PostgreSQL, Prisma, Redis, BullMQ, MongoDB, SQLite, S3/MinIO; Docker, Docker Swarm, Nginx, Oracle Cloud, DigitalOcean, GitHub Actions, Vitest, Turborepo, WebSockets, WebRTC

## Education
- Bachelor of Computer Applications (BCA) — Yeti International College, Kathmandu · 2023 – Present
- +2 Science — Baylor International Academy, Banepa · 2021 – 2022

## Certifications
- Building with the Claude API — Anthropic · Aug 2026 · Credential ID 8oaoqg2svdiy (skills: agents, Model Context Protocol)
- Claude 101, certificate of completion — Anthropic · Aug 2026 · Credential ID 47svpf4dqa42
- HackerRank Angular (Intermediate)
- 100xDevs Full-Stack Development
