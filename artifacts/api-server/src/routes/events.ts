import { Router, type IRouter } from "express";
import { addClient, removeClient } from "../events.js";

const router: IRouter = Router();

router.get("/", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  res.write(`data: ${JSON.stringify({ type: "connected", data: null })}\n\n`);

  addClient(res);

  req.on("close", () => {
    removeClient(res);
  });
});

export default router;
