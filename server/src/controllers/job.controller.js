import { Job } from "../models/job.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createJob = asyncHandler(async (req, res) => {
  const {
    company,
    role,
    jobUrl,
    location,
    jobType,
    salary,
    description,
    status,
    appliedDate,
    interviewDate,
    notes,
    skills,
    resumeVersion,
  } = req.body;

  if (!company || !role) {
    throw new ApiError(400, "Company and role are required");
  }

  const job = await Job.create({
    user: req.user._id,
    company,
    role,
    jobUrl,
    location,
    jobType,
    salary,
    description,
    status,
    appliedDate,
    interviewDate,
    notes,
    skills,
    resumeVersion,
  });

  return res
    .status(201)
    .json(new ApiResponse(201, job, "Job created successfully"));
});

const getJobs = asyncHandler(async (req, res) => {
  const { search, status, location, jobType, page = 1, limit = 10 } = req.query;

  const filter = {
    user: req.user._id,
  };

  // Search company or role
  if (search) {
    filter.$or = [
      {
        company: {
          $regex: search,
          $options: "i",
        },
      },
      {
        role: {
          $regex: search,
          $options: "i",
        },
      },
    ];
  }

  // Filter by status
  if (status) {
    filter.status = status;
  }

  // Filter by location
  if (location) {
    filter.location = {
      $regex: location,
      $options: "i",
    };
  }

  // Filter by job type
  if (jobType) {
    filter.jobType = jobType;
  }

  const pageNumber = Math.max(Number(page), 1);
  const limitNumber = Math.min(Number(limit), 50);

  const skip = (pageNumber - 1) * limitNumber;

  const [jobs, totalJobs] = await Promise.all([
    Job.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNumber),

    Job.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalJobs / limitNumber);

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        jobs,
        pagination: {
          currentPage: pageNumber,
          limit: limitNumber,
          totalJobs,
          totalPages,
          hasNextPage: pageNumber < totalPages,
          hasPreviousPage: pageNumber > 1,
        },
      },
      "Jobs fetched successfully",
    ),
  );
});

const getJobById = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findOne({
    _id: jobId,
    user: req.user._id,
  });

  if (!job) {
    throw new ApiError(404, "Job not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Job fetched successfully"));
});

const updateJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const allowedFields = [
    "company",
    "role",
    "jobUrl",
    "location",
    "jobType",
    "salary",
    "description",
    "status",
    "appliedDate",
    "interviewDate",
    "notes",
    "skills",
    "resumeVersion",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const job = await Job.findOneAndUpdate(
    {
      _id: jobId,
      user: req.user._id,
    },
    {
      $set: updates,
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!job) {
    throw new ApiError(404, "Job not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, job, "Job updated successfully"));
});

const deleteJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;

  const job = await Job.findOneAndDelete({
    _id: jobId,
    user: req.user._id,
  });

  if (!job) {
    throw new ApiError(404, "Job not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Job deleted successfully"));
});

export { createJob, getJobs, getJobById, updateJob, deleteJob };
