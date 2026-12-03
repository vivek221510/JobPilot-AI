import { PDFParse } from "pdf-parse";
import { ApiError } from "./ApiError.js";

const extractPdfText = async (fileBuffer) => {
  if (!Buffer.isBuffer(fileBuffer) || fileBuffer.length === 0) {
    throw new ApiError(400, "A valid PDF buffer is required");
  }

  let parser;

  try {
    parser = new PDFParse({
      data: new Uint8Array(fileBuffer),
    });

    const result = await parser.getText();
    const extractedText = result.text?.trim();

    if (!extractedText) {
      throw new ApiError(422, "No text could be extracted from this PDF");
    }

    return extractedText;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(422, "Unable to extract text from the PDF");
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
};

export { extractPdfText };
