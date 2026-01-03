const multer = require('multer');
const path = require('path');
const fs = require('fs');
const config = require('../config/config');

// Ensure upload directories exist
const uploadDir = config.upload.dir;
const imageDir = path.join(uploadDir, 'images');
const videoDir = path.join(uploadDir, 'videos');
const pdfDir = path.join(uploadDir, 'pdfs');

[uploadDir, imageDir, videoDir, pdfDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (config.upload.allowedImageTypes.includes(file.mimetype)) {
      cb(null, imageDir);
    } else if (config.upload.allowedVideoTypes.includes(file.mimetype)) {
      cb(null, videoDir);
    } else if (config.upload.allowedPdfTypes.includes(file.mimetype)) {
      cb(null, pdfDir);
    } else {
      cb(new Error('Invalid file type'), null);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + '-' + uniqueSuffix + ext);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    ...config.upload.allowedImageTypes,
    ...config.upload.allowedVideoTypes,
    ...config.upload.allowedPdfTypes,
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type. Allowed types: ${allowedTypes.join(', ')}`), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: config.upload.maxFileSize,
  },
  fileFilter: fileFilter,
});

/**
 * Middleware for single file upload
 */
const uploadSingle = (fieldName = 'file') => {
  return upload.single(fieldName);
};

/**
 * Middleware for multiple file upload
 */
const uploadMultiple = (fieldName = 'files', maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

/**
 * Get file type from mime type
 */
const getFileType = (mimetype) => {
  if (config.upload.allowedImageTypes.includes(mimetype)) {
    return 'image';
  } else if (config.upload.allowedVideoTypes.includes(mimetype)) {
    return 'video';
  } else if (config.upload.allowedPdfTypes.includes(mimetype)) {
    return 'pdf';
  }
  return null;
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  getFileType,
  uploadDir,
  imageDir,
  videoDir,
  pdfDir,
};

