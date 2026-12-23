import { Router } from "express";
import { authMiddleware } from "../middlewares/authMiddleware";


export const commentRouter = Router()
commentRouter.use(authMiddleware)

// commentRouter.post('/')