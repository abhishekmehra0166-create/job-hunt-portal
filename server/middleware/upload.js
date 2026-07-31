const multer = require('multer');
const ApiError = require('../utils/ApiError');

const storage = multer.memoryStorage(); // buffer streamed straight to Cloudinary, never touches disk

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
const RESUME_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const fileFilter = (allowedTypes) => (req, file, cb) => {
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(ApiError.badRequest(`Unsupported file type: ${file.mimetype}`), false);
  }
};

const uploadImage = multer({
  storage,
  fileFilter: fileFilter(IMAGE_TYPES),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

const uploadResume = multer({
  storage,
  fileFilter: fileFilter(RESUME_TYPES),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

module.exports = { uploadImage, uploadResume };
