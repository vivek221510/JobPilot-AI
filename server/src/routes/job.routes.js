import { Router } from "express";

import {
  createJob,
  getJobs,
  getJobById,
  updateJob,
  deleteJob,
  getJobStats,
} from "../controllers/job.controller.js";

import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/").post(createJob).get(getJobs);

router.get("/stats", getJobStats);

router.route("/:jobId").get(getJobById).patch(updateJob).delete(deleteJob);

export default router;
