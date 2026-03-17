import { Router, type IRouter } from "express";
import { exec } from "child_process";
import { ExecuteCliCommandQueryParams, ExecuteCliCommandResponse } from "@workspace/api-zod";
import { appendMessage } from "./session.js";

const router: IRouter = Router();

let isBusy = false;

export function getIsBusy() {
  return isBusy;
}

router.get("/", async (req, res) => {
  const parsed = ExecuteCliCommandQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: "Missing or invalid 'command' query parameter" });
    return;
  }

  const command = parsed.data.command;

  if (isBusy) {
    res.status(409).json({ error: "Backend is currently busy executing another command" });
    return;
  }

  isBusy = true;
  await appendMessage("work", `Running: ${command}`);

  const result = await new Promise<{ stdout: string; stderr: string; exitCode: number }>((resolve) => {
    exec(command, { timeout: 60000, cwd: process.cwd() }, (error, stdout, stderr) => {
      resolve({
        stdout: stdout || "",
        stderr: stderr || "",
        exitCode: error?.code ?? (error ? 1 : 0),
      });
    });
  });

  isBusy = false;

  const output = result.stdout || result.stderr || "(no output)";
  await appendMessage("output", output);

  const data = ExecuteCliCommandResponse.parse({
    command,
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
    success: result.exitCode === 0,
  });

  res.json(data);
});

export function getStatus() {
  return isBusy ? "busy" : "idle";
}

export default router;
