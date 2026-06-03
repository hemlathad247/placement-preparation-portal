import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import usersRouter from "./users";
import questionsRouter from "./questions";
import testsRouter from "./tests";
import materialsRouter from "./materials";
import dashboardRouter from "./dashboard";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(questionsRouter);
router.use(testsRouter);
router.use(materialsRouter);
router.use(dashboardRouter);
router.use(adminRouter);

export default router;
