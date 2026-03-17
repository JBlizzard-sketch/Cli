import { Router, type IRouter } from "express";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  PostSessionMessageBody,
  GetSessionHistoryResponse,
  ClearSessionHistoryResponse,
} from "@workspace/api-zod";
import { broadcast } from "../events.js";

const WORKSPACE_ROOT = path.resolve(process.cwd(), "..", "..");
const HISTORY_FILE = path.join(WORKSPACE_ROOT, "session_history.json");

export interface SessionMessage {
  id: string;
  type: "user" | "gemini" | "work" | "output";
  content: string;
  timestamp: string;
  sessionId?: string;
}

interface HistoryStore {
  currentSessionId: string;
  messages: SessionMessage[];
}

async function readStore(): Promise<HistoryStore> {
  try {
    const raw = await fs.readFile(HISTORY_FILE, "utf-8");
    return JSON.parse(raw) as HistoryStore;
  } catch {
    const sessionId = crypto.randomUUID();
    return { currentSessionId: sessionId, messages: [] };
  }
}

async function writeStore(store: HistoryStore): Promise<void> {
  await fs.writeFile(HISTORY_FILE, JSON.stringify(store, null, 2), "utf-8");
}

function sortedMessages(messages: SessionMessage[]): SessionMessage[] {
  return [...messages].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}

export async function appendMessage(
  type: SessionMessage["type"],
  content: string,
  sessionId?: string
): Promise<SessionMessage> {
  const store = await readStore();
  const sid = sessionId || store.currentSessionId;
  const msg: SessionMessage = {
    id: crypto.randomUUID(),
    type,
    content,
    timestamp: new Date().toISOString(),
    sessionId: sid,
  };
  store.messages.push(msg);
  await writeStore(store);
  broadcast({ type: "message", data: msg });
  return msg;
}

const router: IRouter = Router();

router.get("/history", async (_req, res) => {
  const store = await readStore();
  const sorted = sortedMessages(store.messages);
  const data = GetSessionHistoryResponse.parse({
    messages: sorted,
    sessionId: store.currentSessionId,
    totalMessages: sorted.length,
  });
  res.json(data);
});

router.post("/message", async (req, res) => {
  const parsed = PostSessionMessageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const msg = await appendMessage(
    parsed.data.type,
    parsed.data.content,
    parsed.data.sessionId
  );
  res.status(201).json(msg);
});

router.delete("/clear", async (_req, res) => {
  const store = await readStore();
  store.messages = [];
  store.currentSessionId = crypto.randomUUID();
  await writeStore(store);
  broadcast({ type: "clear", data: null });
  const data = ClearSessionHistoryResponse.parse({ success: true });
  res.json(data);
});

export default router;
