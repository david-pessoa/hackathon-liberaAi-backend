import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";

export const documentRouter = Router()

documentRouter.use(authMiddleware)

// documentRouter.get('/')