import { Router, type IRouter } from "express";
import healthRouter from "./health";
import featureFlagsRouter from "./feature-flags";
import analyticsRouter from "./analytics";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/feature-flags", featureFlagsRouter);
router.use("/analytics", analyticsRouter);

export default router;
