import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import sessionRouter from "./session.js";
import systemRouter from "./system.js";
import cliRouter from "./cli.js";
import eventsRouter from "./events.js";
import memoryRouter from "./memory.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/session", sessionRouter);
router.use("/system", systemRouter);
router.use("/cli", cliRouter);
router.use("/events", eventsRouter);
router.use("/memory", memoryRouter);

export default router;
