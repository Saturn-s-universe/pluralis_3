import { Router, type IRouter } from "express";
import healthRouter from "./health";
import { authRouter } from "./auth";
import { altersRouter } from "./alters";
import { journalRouter } from "./journal";
import { friendsRouter } from "./friends";
import { foldersRouter } from "./folders";
import { customFieldsRouter } from "./customFields";
import { dashboardRouter } from "./dashboard";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/alters", altersRouter);
router.use("/journal", journalRouter);
router.use("/friends", friendsRouter);
router.use("/folders", foldersRouter);
router.use("/custom-fields", customFieldsRouter);
router.use("/dashboard", dashboardRouter);

export default router;
