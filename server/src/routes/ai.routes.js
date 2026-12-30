import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";

import { aiLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  analyzeJob,
  matchResume,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
} from "../controllers/ai.controller.js";

const router = Router();

// All AI routes require authentication
router.use(verifyJWT);

router.post("/analyze-job", aiLimiter, analyzeJob);

router.post("/match-resume", aiLimiter, matchResume);

router.get("/history", getAnalysisHistory);

router.get("/history/:analysisId", getAnalysisById);

router.delete("/history/:analysisId", deleteAnalysis);

export default router;
