import { Router } from "express";

import {
  getResumes,
  getResumeById,
  setDefaultResume,
  deleteResume,
  uploadResume,
  getResumeViewUrl,
} from "../controllers/resume.controller.js";

import { upload } from "../middlewares/multer.middleware.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.post("/upload", upload.single("resume"), uploadResume);

router.route("/").get(getResumes);

router.get("/:resumeId", getResumeById);

router.get("/:resumeId/view-url", getResumeViewUrl);

router.patch("/:resumeId/default", setDefaultResume);

router.delete("/:resumeId", deleteResume);

export default router;
