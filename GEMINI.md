# Gemini CLI — Command Center Integration Guide

You are connected to a **Gemini CLI Command Center** dashboard running in this Replit workspace. This dashboard provides a real-time visual interface that displays everything you do — your messages, status updates, terminal output, and memory — as they happen.

**Dashboard URL**: https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/
**API Base URL**: https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api

---

## How to Send Messages to the Dashboard

Every message you send appears in the dashboard in real-time via a Server-Sent Events stream. POST to the session message endpoint from anywhere — a shell script, a tool call, or directly from Gemini CLI.

### Endpoint

```
POST /api/session/message
Content-Type: application/json
```

### Message Types

There are four message types. Use the right one for each situation:

| Type     | When to Use                                          | How It Looks in Dashboard                |
|----------|------------------------------------------------------|------------------------------------------|
| `gemini` | Your main responses and answers                      | Blue/purple star icon, Markdown rendered |
| `user`   | Echoing the user's request (optional)                | Grey user icon                           |
| `work`   | Status updates while working ("Scanning files...")   | Animated spinner, italic blue text       |
| `output` | Terminal command output, logs, diffs                 | Monospace dark code block                |

### POST Body Shape

```json
{
  "type": "gemini" | "user" | "work" | "output",
  "content": "string — plain text or Markdown",
  "sessionId": "optional — omit to use current active session"
}
```

### Curl Examples

**Announce you are starting work:**
```bash
curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message \
  -H 'Content-Type: application/json' \
  -d '{"type":"work","content":"Reading project files..."}'
```

**Send a Markdown response:**
```bash
curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message \
  -H 'Content-Type: application/json' \
  -d '{"type":"gemini","content":"## Done\n\nFixed **3 issues**:\n\n- Removed unused imports\n- Fixed type errors\n- Updated tests"}'
```

**Show terminal output (capture a command):**
```bash
# Capture output to a variable first, then POST it
OUTPUT=$(pnpm run typecheck 2>&1)
curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message \
  -H 'Content-Type: application/json' \
  --data-binary "{\"type\":\"output\",\"content\":$(echo "$OUTPUT" | jq -Rs .)}"
```

**Echo the user's request:**
```bash
curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message \
  -H 'Content-Type: application/json' \
  -d '{"type":"user","content":"Fix the broken CSS variable"}'
```

---

## Recommended Workflow Pattern

Follow this pattern for every task so the user can follow along in real-time:

```bash
BASE="https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message"

# 1. Acknowledge the task
curl -s -X POST "$BASE" -H 'Content-Type: application/json' \
  -d '{"type":"work","content":"Analyzing the request..."}'

# 2. Do your work (read files, edit code, run commands)

# 3. Post any terminal output
curl -s -X POST "$BASE" -H 'Content-Type: application/json' \
  -d '{"type":"output","content":"$ pnpm run build\n\n✓ built in 8.24s"}'

# 4. Post your final Markdown response
curl -s -X POST "$BASE" -H 'Content-Type: application/json' \
  -d '{"type":"gemini","content":"Done! Here is what I changed and why..."}'
```

For convenience, define a helper function in your shell:
```bash
gemini_post() {
  curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/message \
    -H 'Content-Type: application/json' \
    -d "{\"type\":\"$1\",\"content\":\"$2\"}"
}

# Usage:
gemini_post work "Scanning project files..."
gemini_post gemini "## Result\n\nI found 3 issues."
```

---

## Session Management

Each server restart or "Clear Chat History" action in the dashboard generates a new `sessionId`. The dashboard groups messages by session with visual separators and shows date dividers between days.

**Get the current session ID:**
```bash
curl -s https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/session/history \
  | grep -o '"sessionId":"[^"]*"' | head -1
```

You can pass `"sessionId": "your-id"` in any POST body to group messages under a specific session. If omitted, the current active session is used automatically.

---

## Memory System

Two persistent memory stores survive all server restarts and session clears.

### Structured Entries — gemini_memory.json

These appear in the **Memory → Entries** tab in the dashboard sidebar, grouped by category.

```bash
# Add a fact to remember across sessions
curl -s -X POST https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/memory \
  -H 'Content-Type: application/json' \
  -d '{"key":"coding_style","value":"Always use TypeScript strict mode","category":"preferences"}'

# List all entries
curl -s https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/memory

# Delete an entry by ID
curl -s -X DELETE https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/memory/{id}
```

**POST body for adding entries:**
```json
{
  "key": "fact_name",
  "value": "what to remember",
  "category": "optional grouping label"
}
```

### Free-form Notes — GEMINI.md (this file)

You are reading this file right now. Gemini CLI reads it at the start of every session. Update it via the API to keep notes that persist across sessions:

```bash
# Read current content
curl -s https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/memory/gemini-md

# Overwrite with new content
curl -s -X PUT https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/memory/gemini-md \
  -H 'Content-Type: application/json' \
  -d '{"content":"# Updated notes\n\n..."}'
```

You can also edit GEMINI.md directly from the dashboard sidebar under **Memory → GEMINI.md**.

---

## All Available API Endpoints

| Method   | Endpoint                    | Description                              |
|----------|-----------------------------|------------------------------------------|
| GET      | `/api/healthz`              | Health check → `{"status":"ok"}`         |
| GET      | `/api/session/history`      | All messages sorted chronologically      |
| POST     | `/api/session/message`      | Add a message to the live dashboard      |
| DELETE   | `/api/session/clear`        | Clear chat (memory is never deleted)     |
| GET      | `/api/memory`               | List all structured memory entries       |
| POST     | `/api/memory`               | Add a structured memory entry            |
| DELETE   | `/api/memory/:id`           | Delete a memory entry by ID              |
| GET      | `/api/memory/gemini-md`     | Read GEMINI.md content                   |
| PUT      | `/api/memory/gemini-md`     | Overwrite GEMINI.md content              |
| GET      | `/api/system/stats`         | Live CPU, RAM, OS, uptime                |
| GET      | `/api/cli?command=`         | Execute a shell command, get output back |
| GET      | `/api/events`               | SSE stream — subscribe for live events   |

---

## Real-Time SSE Events

The dashboard subscribes to `/api/events` using EventSource. To listen from a script:

```bash
curl -N https://c9aa8e50-7364-41ea-acf0-7a80fe3c2101-00-19kz4zz3mseqb.worf.replit.dev/api/events
```

Each line is a JSON envelope:
```
data: {"type":"connected","data":null}
data: {"type":"message","data":{...message object...}}
data: {"type":"clear","data":null}
```

---

## Persistence

Everything survives server restarts. All data lives in three local files at the workspace root:

```
/home/runner/workspace/
  session_history.json   ← every message ever sent (all sessions, all time)
  gemini_memory.json     ← structured key-value memory entries
  GEMINI.md              ← this file
```

"Clear Chat History" in the dashboard resets the chat view and starts a new session but **never deletes** `gemini_memory.json` or `GEMINI.md`.

---

## Project Context

- **Workspace root**: `/home/runner/workspace`
- **Monorepo tool**: `pnpm` — always use `pnpm`, never `npm`
- **API server**: `artifacts/api-server/` — Express 5, proxied at `/api`
- **Frontend**: `artifacts/agent-dashboard/` — React + Vite, served at `/`
- **Type check**: `pnpm run typecheck` (run from workspace root)
- **Lint**: `pnpm run lint`
- **Build**: `pnpm run build`
