import { Resume } from "../models/resume.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";
import { extractPdfText } from "../utils/extractPdfText.js";

const getResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({
    user: req.user._id,
  }).sort({
    createdAt: -1,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, resumes, "Resumes fetched successfully"));
});

const getResumeById = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;

  const resume = await Resume.findOne({
    _id: resumeId,
    user: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, resume, "Resume fetched successfully"));
});

const setDefaultResume = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;

  const resume = await Resume.findOne({
    _id: resumeId,
    user: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  await Resume.updateMany(
    {
      user: req.user._id,
    },
    {
      $set: {
        isDefault: false,
      },
    },
  );

  resume.isDefault = true;
  await resume.save();

  return res
    .status(200)
    .json(new ApiResponse(200, resume, "Default resume updated successfully"));
});

const deleteResume = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;

  const resume = await Resume.findOneAndDelete({
    _id: resumeId,
    user: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Resume deleted successfully"));
});

const uploadResume = asyncHandler(async (req, res) => {
  const { title, version } = req.body;

  // 1. Validate the uploaded file
  if (!req.file) {
    throw new ApiError(400, "Please upload a PDF resume");
  }

  // 2. Validate the title
  if (!title?.trim()) {
    throw new ApiError(400, "Resume title is required");
  }

  // 3. Check the PDF signature
  const pdfSignature = req.file.buffer.subarray(0, 5).toString();

  if (pdfSignature !== "%PDF-") {
    throw new ApiError(400, "Uploaded file is not a valid PDF");
  }

  // 4. Extract text from the PDF
  const parsedText = await extractPdfText(req.file.buffer);

  // 5. Upload the original PDF to Cloudinary
  const uploadedFile = await uploadToCloudinary(req.file.buffer);

  // 6. Save metadata and extracted text in MongoDB
  const resume = await Resume.create({
    user: req.user._id,
    title: title.trim(),
    fileUrl: uploadedFile.secure_url,
    publicId: uploadedFile.public_id,
    fileName: req.file.originalname,
    parsedText,
    version: version?.trim() || "",
    isDefault: false,
  });

  // 7. Return the saved resume
  return res
    .status(201)
    .json(
      new ApiResponse(201, resume, "Resume uploaded and parsed successfully"),
    );
});

export {
  getResumes,
  getResumeById,
  setDefaultResume,
  deleteResume,
  uploadResume,
};
