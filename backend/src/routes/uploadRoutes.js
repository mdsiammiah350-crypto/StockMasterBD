import { Router } from "express";
import { uploadImage } from "../controllers/uploadController.js";
import { authenticate } from "../middleware/auth.js";
import { imageUploadMiddleware } from "../utils/imageUpload.js";
const router = Router();
router.use(authenticate);
router.post("/", imageUploadMiddleware.single("image"), uploadImage);
var stdin_default = router;
export {
  stdin_default as default
};
