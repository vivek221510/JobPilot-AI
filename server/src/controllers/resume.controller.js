import { Resume } from "../models/resume.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/cloudinaryUpload.js";
import { extractPdfText } from "../utils/extractPdfText.js";
import { cloudinary } from "../config/cloudinary.js";

const getResumes = asyncHandler(async (req, res) => {
  const resumes = await Resume.find({
    user: req.user._id,
  })
    .select(
      "_id title fileUrl fileName version isDefault deliveryType createdAt",
    )
    .sort({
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
  }).select(
    "_id title fileUrl fileName version isDefault deliveryType createdAt",
  );

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, resume, "Resume fetched successfully"));
});

const getResumeViewUrl = asyncHandler(async (req, res) => {
  const { resumeId } = req.params;

  const resume = await Resume.findOne({
    _id: resumeId,
    user: req.user._id,
  }).select("publicId deliveryType");

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  if (resume.deliveryType !== "authenticated") {
    throw new ApiError(
      409,
      "This resume needs to be migrated to secure delivery.",
    );
  }

  const fileUrl = cloudinary.utils.private_download_url(
    resume.publicId,
    "pdf",
    {
      resource_type: "raw",
      type: "authenticated",
      expires_at: Math.floor(Date.now() / 1000) + 300,
      attachment: false,
    },
  );

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { fileUrl },
        "Secure resume URL generated successfully",
      ),
    );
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

  // 1. Find the resume belonging to the logged-in user
  const resume = await Resume.findOne({
    _id: resumeId,
    user: req.user._id,
  });

  if (!resume) {
    throw new ApiError(404, "Resume not found");
  }

  // 2. Delete the PDF from Cloudinary
  if (resume.publicId) {
    const cloudinaryResponse = await cloudinary.uploader.destroy(
      resume.publicId,
      {
        resource_type: "raw",
        type: resume.deliveryType || "upload",
        invalidate: true,
      },
    );

    // Allow deletion to continue if the file is already missing
    if (
      !cloudinaryResponse ||
      !["ok", "not found"].includes(cloudinaryResponse.result)
    ) {
      throw new ApiError(502, "Failed to delete resume from Cloudinary");
    }
  }

  // 3. Delete the MongoDB document
  await Resume.deleteOne({
    _id: resume._id,
    user: req.user._id,
  });

  // 4. Send success response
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

  if (title.trim().length > 100) {
    throw new ApiError(400, "Resume title cannot exceed 100 characters");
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
  let resume;

  try {
    resume = await Resume.create({
      user: req.user._id,
      title: title.trim(),
      fileUrl: uploadedFile.secure_url,
      publicId: uploadedFile.public_id,
      fileName: req.file.originalname,
      parsedText,
      version: version?.trim() || "",
      isDefault: false,
      deliveryType: uploadedFile.type || "authenticated",
    });
  } catch (error) {
    // MongoDB save failed. Clean up the uploaded Cloudinary file.
    try {
      const cleanupResult = await cloudinary.uploader.destroy(
        uploadedFile.public_id,
        {
          resource_type: "raw",
          type: uploadedFile.type || "authenticated",
          invalidate: true,
        },
      );

      if (
        cleanupResult.result !== "ok" &&
        cleanupResult.result !== "not found"
      ) {
        console.error("CLOUDINARY CLEANUP FAILED:", cleanupResult);
      }
    } catch (cleanupError) {
      console.error("CLOUDINARY CLEANUP ERROR:", cleanupError);
    }

    // Preserve the original MongoDB error.
    throw error;
  }

  // 7. Return the saved resume
  const safeResume = {
    _id: resume._id,
    title: resume.title,
    fileUrl: resume.fileUrl,
    fileName: resume.fileName,
    version: resume.version,
    isDefault: resume.isDefault,
    deliveryType: resume.deliveryType,
    createdAt: resume.createdAt,
  };

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        safeResume,
        "Resume uploaded and parsed successfully",
      ),
    );
});

export {
  getResumes,
  getResumeById,
  setDefaultResume,
  deleteResume,
  uploadResume,
  getResumeViewUrl,
};
