import { cloudinary } from "../config/cloudinary.js";
import { ApiError } from "./ApiError.js";

const uploadToCloudinary = async (fileBuffer) => {
  if (!fileBuffer || !Buffer.isBuffer(fileBuffer)) {
    throw new ApiError(400, "Valid file buffer is required");
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "jobpilot/resumes",
        resource_type: "raw",
        format: "pdf",
        type: "authenticated",
      },
      (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", {
            message: error.message,
            http_code: error.http_code,
            name: error.name,
          });

          return reject(
            new ApiError(502, "Failed to upload resume to Cloudinary"),
          );
        }

        if (!result) {
          return reject(
            new ApiError(502, "Cloudinary returned no upload result"),
          );
        }

        resolve(result);
      },
    );

    uploadStream.on("error", () => {
      reject(new ApiError(502, "Cloudinary upload stream failed"));
    });

    uploadStream.end(fileBuffer);
  });
};

export { uploadToCloudinary };
