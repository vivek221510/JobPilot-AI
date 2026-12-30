import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {
  analyzeJobDescription,
  matchResumeToJob,
} from "../services/ai.service.js";
import { Resume } from "../models/resume.model.js";

import { JobAnalysis } from "../models/jobAnalysis.model.js";
import mongoose from "mongoose";

const analyzeJob = asyncHandler(async (req, res) => {
  const { jobDescription } = req.body;

  if (typeof jobDescription !== "string" || !jobDescription.trim()) {
    throw new ApiError(400, "Job description is required");
  }

  const cleanedJobDescription = jobDescription.trim();

  if (cleanedJobDescription.length > 20000) {
    throw new ApiError(400, "Job description cannot exceed 20000 characters");
  }

  const analysis = await analyzeJobDescription(cleanedJobDescription);

  return res
    .status(200)
    .json(
      new ApiResponse(200, analysis, "Job description analyzed successfully"),
    );
});

const matchResume = asyncHandler(async (req, res) => {
  const { resumeId, jobDescription } = req.body;

  if (!resumeId || !mongoose.isValidObjectId(resumeId)) {
    throw new ApiError(400, "A valid resume ID is required");
  }

  if (
    !jobDescription ||
    typeof jobDescription !== "string" ||
    !jobDescription.trim()
  ) {
    throw new ApiError(400, "Job description is required");
  }

  if (jobDescription.length > 20000) {
    throw new ApiError(400, "Job description cannot exceed 20000 characters");
  }

  const resume = await Resume.findOne({
    _id: resumeId,
    user: req.user._id,
  }).select("parsedText");

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  if (!resume.parsedText?.trim()) {
    throw new ApiError(422, "No extracted text found for this resume");
  }

  const result = await matchResumeToJob(
    resume.parsedText,
    jobDescription.trim(),
  );

  const savedAnalysis = await JobAnalysis.create({
    user: req.user._id,
    resume: resume._id,
    jobDescription: jobDescription.trim(),
    matchScore: result.matchScore,
    matchedSkills: result.matchedSkills,
    missingSkills: result.missingSkills,
    strengths: result.strengths,
    improvementSuggestions: result.improvementSuggestions,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        savedAnalysis,
        "Resume matched and analysis saved successfully",
      ),
    );
});

const getAnalysisHistory = asyncHandler(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);

  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    throw new ApiError(
      400,
      "Page must be a positive integer and limit must be between 1 and 50",
    );
  }

  const skip = (page - 1) * limit;

  const [analyses, totalAnalyses] = await Promise.all([
    JobAnalysis.find({
      user: req.user._id,
    })
      .select(
        "_id resume jobDescription matchScore matchedSkills missingSkills strengths improvementSuggestions createdAt",
      )
      .populate("resume", "title fileName version")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),

    JobAnalysis.countDocuments({
      user: req.user._id,
    }),
  ]);

  const totalPages = Math.ceil(totalAnalyses / limit);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        analyses,
        pagination: {
          currentPage: page,
          pageSize: limit,
          totalAnalyses,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      "AI analysis history fetched successfully",
    ),
  );
});

const getAnalysisById = asyncHandler(async (req, res) => {
  const { analysisId } = req.params;

  if (!mongoose.isValidObjectId(analysisId)) {
    throw new ApiError(400, "Invalid analysis ID");
  }

  const analysis = await JobAnalysis.findOne({
    _id: analysisId,
    user: req.user._id,
  }).populate("resume", "title fileName version");

  if (!analysis) {
    throw new ApiError(404, "Analysis not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, analysis, "AI analysis fetched successfully"));
});

const deleteAnalysis = asyncHandler(async (req, res) => {
  const { analysisId } = req.params;

  if (!mongoose.isValidObjectId(analysisId)) {
    throw new ApiError(400, "Invalid analysis ID");
  }

  const deletedAnalysis = await JobAnalysis.findOneAndDelete({
    _id: analysisId,
    user: req.user._id,
  });

  if (!deletedAnalysis) {
    throw new ApiError(404, "Analysis not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Analysis deleted successfully"));
});

export {
  analyzeJob,
  matchResume,
  getAnalysisHistory,
  getAnalysisById,
  deleteAnalysis,
};
