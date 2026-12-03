import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
  analyzeJob,
  matchResume,
  getAnalysisHistory,
  getAnalysisById,
} from "../controllers/ai.controller.js";

const router = Router();

// All AI routes require authentication
router.use(verifyJWT);

router.post("/analyze-job", analyzeJob);

router.post("/match-resume", matchResume);

router.get("/history", getAnalysisHistory);

router.get("/history/:analysisId", getAnalysisById);

export default router;
