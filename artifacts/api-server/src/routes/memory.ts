import { Router, type IRouter } from "express";
import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  GetMemoryResponse,
  AddMemoryEntryBody,
  DeleteMemoryEntryParams,
  DeleteMemoryEntryResponse,
  UpdateGeminiMdBody,
  GetGeminiMdResponse,
  UpdateGeminiMdResponse,
} from "@workspace/api-zod";
import { broadcast } from "../events.js";

const WORKSPACE_ROOT = path.resolve(process.cwd(), "..", "..");
const MEMORY_FILE = path.join(WORKSPACE_ROOT, "gemini_memory.json");
const GEMINI_MD_FILE = path.join(WORKSPACE_ROOT, "GEMINI.md");

export interface MemoryEntry {
  id: string;
  key: string;
  value: string;
  category?: string;
  timestamp: string;
}

async function readMemory(): Promise<MemoryEntry[]> {
  try {
    const raw = await fs.readFile(MEMORY_FILE, "utf-8");
    return JSON.parse(raw) as MemoryEntry[];
  } catch {
    return [];
  }
}

async function writeMemory(entries: MemoryEntry[]): Promise<void> {
  await fs.writeFile(MEMORY_FILE, JSON.stringify(entries, null, 2), "utf-8");
}

const router: IRouter = Router();

router.get("/", async (_req, res) => {
  const entries = await readMemory();
  const data = GetMemoryResponse.parse({ entries, totalEntries: entries.length });
  res.json(data);
});

router.post("/", async (req, res) => {
  const parsed = AddMemoryEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  const entries = await readMemory();
  const entry: MemoryEntry = {
    id: crypto.randomUUID(),
    key: parsed.data.key,
    value: parsed.data.value,
    category: parsed.data.category,
    timestamp: new Date().toISOString(),
  };
  entries.push(entry);
  await writeMemory(entries);
  broadcast({ type: "memory_update", data: entry });
  res.status(201).json(entry);
});

router.delete("/:id", async (req, res) => {
  const parsed = DeleteMemoryEntryParams.safeParse(req.params);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const entries = await readMemory();
  const filtered = entries.filter((e) => e.id !== parsed.data.id);
  await writeMemory(filtered);
  const data = DeleteMemoryEntryResponse.parse({ success: true });
  res.json(data);
});

router.get("/gemini-md", async (_req, res) => {
  try {
    const content = await fs.readFile(GEMINI_MD_FILE, "utf-8");
    const data = GetGeminiMdResponse.parse({ content, exists: true });
    res.json(data);
  } catch {
    const data = GetGeminiMdResponse.parse({
      content: "# Gemini CLI Memory\n\nNo memory file found yet.",
      exists: false,
    });
    res.json(data);
  }
});

router.put("/gemini-md", async (req, res) => {
  const parsed = UpdateGeminiMdBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }
  await fs.writeFile(GEMINI_MD_FILE, parsed.data.content, "utf-8");
  broadcast({ type: "gemini_md_update", data: { content: parsed.data.content } });
  const data = UpdateGeminiMdResponse.parse({
    content: parsed.data.content,
    exists: true,
  });
  res.json(data);
});

export default router;
