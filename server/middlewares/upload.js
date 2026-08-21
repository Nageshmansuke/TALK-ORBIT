import multer from "multer";
import path from "path";
import config from "../config/index.js";

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profile-image" || file.fieldname === "group-image") {
      cb(null, `${config.uploadRoot}/profiles/`);
    } else {
      cb(null, `${config.uploadRoot}/files/`);
    }
  },
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${unique}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed =
    file.fieldname === "profile-image" || file.fieldname === "group-image"
      ? config.allowedImageMimes
      : config.allowedFileMimes;

  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`File type ${file.mimetype} is not allowed`), false);
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: config.maxFileSize },
  fileFilter,
});

export default upload;
