import { Router, type IRouter } from "express";
import healthRouter from "./health";
import fichasRouter from "./fichas";
import usersRouter from "./users";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(fichasRouter);
router.use(usersRouter);
router.use(statsRouter);

export default router;
