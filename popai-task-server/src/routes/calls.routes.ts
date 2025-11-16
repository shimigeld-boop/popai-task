import { Router } from "express";
import { getAllCalls } from "../controllers/calls.controller";

const router = Router();

router.get("/", getAllCalls);

export default router;
