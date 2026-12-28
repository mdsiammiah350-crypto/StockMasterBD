import { ApiError, asyncHandler } from "../utils/apiError.js";
import { processImageUpload } from "../utils/imageUpload.js";
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please select an image file to upload.");
  }
  const result = await processImageUpload(req.file);
  res.status(201).json({
    success: true,
    message: "Image uploaded successfully.",
    data: result
  });
});
export {
  uploadImage
};
