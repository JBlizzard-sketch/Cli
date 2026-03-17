import { Router, type IRouter } from "express";
import os from "os";
import { GetSystemStatsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/stats", (_req, res) => {
  const totalMemoryMb = os.totalmem() / 1024 / 1024;
  const freeMemoryMb = os.freemem() / 1024 / 1024;
  const uptimeSeconds = os.uptime();
  const cpuCores = os.cpus().length;
  const osInfo = `${os.type()} ${os.release()}`;

  const data = GetSystemStatsResponse.parse({
    os: osInfo,
    cpuCores,
    totalMemoryMb: Math.round(totalMemoryMb),
    freeMemoryMb: Math.round(freeMemoryMb),
    uptimeSeconds: Math.round(uptimeSeconds),
  });

  res.json(data);
});

export default router;
