# Pranav Mishra
**AI Agent Engineer · LLM agents, MCP, RAG & evals · TypeScript / Python**
Kathmandu, Nepal (UTC+5:45), open to remote · +977-9813393593 · pranavmishra632@gmail.com · github.com/CoddingwithPranav · linkedin.com/in/pranav-mishra-9416a6289 · https://coddingwithpranav.github.io/cv/

## Summary
AI Agent Engineer who started as a full-stack developer and moved into agent engineering in 2026. I build agents that do useful work unattended and the guard rails that make them safe to leave running: tool calling, subagents and multi-agent orchestration, MCP servers and clients, RAG with pgvector, sandboxed coding agents (Claude Code, Codex), evals, observability and human-in-the-loop approval. 4+ years of shipping the whole stack around the agent: queues, scheduler, database, dashboard and Docker deployment, with tests and written architecture decisions.

## Experience
### Software Developer, AI Agents — Proshore, Kathmandu · Sep 2026 – Present
- Claude Code plugin for a client team: takes work from a Slack request to a reviewed pull request: plans across the projects a change touches, waits for one human approval, then creates the ticket with a test matrix, works in isolated git worktrees, tests on a local replica of real data, reviews its own diff and opens the PR.
- Guard rails: hooks keep secrets out of commands and logs; a stop gate runs the tests before the agent may finish; an MCP policy limits each tool; evals check that each skill triggers when it should.
- Agent framework: designed the team's agent skill-and-instruction framework (reusable skills, task execution, configurable agent behaviour).
- AI design extension: Chrome/Firefox extension that selects live UI on any page and generates improved components in real time, with several variations and live DOM replacement (GitHub OAuth Device Flow, Copilot HTTP API, prompt templates).
- Stand-up meeting assistant on local models (in progress): a bot joins the team's Google Meet, transcribes with Whisper, answers questions and presents a daily AI-news briefing written by a local model (Gemma on Apple Silicon via MLX), with no paid APIs. Picked the model by benchmarking 5 small models on tool use, reasoning and latency.

### Software Developer (Full-Stack) — Proshore, Kathmandu · Aug 2024 – Sep 2026
- Client web applications in Angular and React with Node.js services; NgRx state management and WebSocket real-time notifications; shipped inside client product teams through code review and automated tests.

### Full-Stack Developer — Logiclync, Kathmandu · Feb 2022 – Aug 2024
- Built and tested production web apps in Angular, React and Next.js from Figma designs.
- REST APIs and CRUD services with Node.js, Express, Prisma and PostgreSQL; WebSocket real-time analytics dashboards.

## Agentic AI Projects
### Nova — Self-Hosted AI Agent & Workflow Automation Platform · Aug 2026 – Present
Stack: TypeScript, Next.js 16, NestJS 11, BullMQ, Redis, PostgreSQL + pgvector, Prisma, Python/FastAPI, React Native, Docker. Code and design decisions: https://coddingwithpranav.github.io/cv/#nova
- Planning agent turns a plain-English request into a validated workflow graph (DAG): reads a live tool manifest, validates with the visual editor's validator, repairs its own errors, hands off to the orchestrator.
- Streaming tool-calling agent loop as a pure async generator (SSE), tested for runaway calls, mid-chain tool errors, declined confirmations and aborts.
- RAG and long-term memory: structure-aware chunking, on-device embeddings (bge-small, ONNX, 384-dim), pgvector HNSW cosine search with a distance cut-off; auto re-embeds when tools change.
- MCP client (remote HTTP, OAuth, SSRF-guarded) with per-tool off/ask/auto permission policies; human-in-the-loop approval cards show cost before any spend, publish or delete.
- One Zod-typed tool definition generates the form, workflow node, API and retries for 120+ tools; DAG orchestrator with parallel fan-out, approvals, webhook/cron triggers and exactly-once schedules (compare-and-swap).
- Multi-provider LLM routing (Gemini, Groq, Cloudflare Workers AI, OpenAI-compatible) with a free/paid gate; atomic Redis Lua reservation of VRAM/RAM before jobs queue; Claude Code and Codex in throwaway Docker sandboxes with an encrypted credential vault.
- In daily use since Oct 2026: 8,000+ jobs run and 287 posts published to two platforms. Self-hosted 24/7 on Oracle Cloud (Nginx, metrics, structured logs); Vitest unit + integration tests; an ADR for each major design decision.

### super-claude — Goal-Driven Autonomous Agent Runtime on Claude Code · Nov 2026 – Present
Stack: Go, SQLite, Claude Code (headless), Agent Skills, subagents, Python/FastAPI, Playwright. Details: https://coddingwithpranav.github.io/cv/#super-claude
- Go daemon and CLI ("sc") turn a goal into a plan and scheduled tasks; each task wakes a fresh headless Claude Code session (cron, dependencies, concurrency lanes, retries, catch-up, full transcripts).
- Self-improving store of Agent Skills: a skill is proven only with evidence (output, contact sheet, score.json); agents log LEARNINGS, rewrite memory and create skills; parallel subagents for sourcing and fact-checks.
- Async inbox for questions; goal-level policy gates every public action. In daily use: 55 scheduled runs in 3 days (Dec 2026), 54 succeeded, $0.17 average cost per run.

### Other projects
- CodeXVibe: agents turn natural language into full Next.js apps (E2B sandboxes, Inngest, tRPC, Next.js 15).
- 2D Pixel Metaverse: real-time multiplayer world (WebSockets, React, Express, Prisma, PostgreSQL, Docker).
- WebRTC video calling with a custom signalling server and SFU.
- Home lab: Docker Swarm, Cloudflare Tunnels, SSH automation, Prometheus/Grafana.
- Bulk email platform: CSV/XLSX import, scheduling, delivery tracking, payments.

## Skills
- Agentic AI: AI agents, tool/function calling, multi-agent systems, subagents, MCP (servers + clients), Claude Code, Agent Skills, plugins and hooks, evals, observability, Codex, human-in-the-loop, agent memory, prompt engineering, context engineering, structured outputs, streaming
- LLMs & RAG: RAG pipelines, chunking, embeddings (ONNX, Transformers.js), pgvector, HNSW, semantic search; Anthropic, OpenAI, Gemini, Groq APIs; local models (MLX, Gemma, Qwen), speech (Whisper, TTS); model routing, benchmarking, cost controls
- Languages: TypeScript, JavaScript, Python, SQL, Bash
- Frameworks: React 19, Next.js 16, Angular, React Native/Expo, Node.js, NestJS, Express, tRPC, FastAPI, NgRx, Tailwind, TanStack Query, React Flow
- Data & DevOps: PostgreSQL, Prisma, Redis, BullMQ, MongoDB, SQLite, S3/MinIO; Docker, Docker Swarm, Nginx, Oracle Cloud, DigitalOcean, GitHub Actions, Vitest, Turborepo, WebSockets, WebRTC

## Education
- Bachelor of Computer Applications (BCA) — Yeti International College, Kathmandu · Jan 2023 – Present
- +2 Science — Baylor International Academy, Banepa · 2021 – 2022

## Certifications
- Building with the Claude API — Anthropic · Aug 2026 · Credential ID 8oaoqg2svdiy (skills: agents, Model Context Protocol)
- Claude 101, certificate of completion — Anthropic · Aug 2026 · Credential ID 47svpf4dqa42
- HackerRank Angular (Intermediate)
- 100xDevs Full-Stack Development
