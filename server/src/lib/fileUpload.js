import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env.js';

// Ensure upload directory exists
const uploadDir = path.resolve(env.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname);
    cb(null, `${uniqueSuffix}${ext}`);
  },
});

// Allowed MIME types for assignment submissions
const ALLOWED_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
  'text/plain',
  'application/zip',
];

// Allowed MIME types for Excel roster uploads
const EXCEL_MIMES = [
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
];

function fileFilter(allowedTypes) {
  return (req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`File type ${file.mimetype} is not allowed`), false);
    }
  };
}

const maxSize = env.MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Multer middleware for assignment file uploads
 */
export const uploadAssignment = multer({
  storage,
  fileFilter: fileFilter(ALLOWED_MIMES),
  limits: { fileSize: maxSize },
});

/**
 * Multer middleware for Excel roster uploads
 */
export const uploadExcel = multer({
  storage,
  fileFilter: fileFilter(EXCEL_MIMES),
  limits: { fileSize: maxSize },
});

/**
 * Validate file magic bytes after upload
 * Uses dynamic import of file-type (ESM package)
 */
export async function validateFileMagicBytes(filePath, expectedMime) {
  try {
    const { fileTypeFromFile } = await import('file-type');
    const type = await fileTypeFromFile(filePath);
    
    if (!type) {
      // Some text files won't have magic bytes - allow them
      if (expectedMime === 'text/plain') return true;
      return false;
    }

    // Map of MIME type families that are compatible
    const mimeFamily = {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['application/zip'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['application/zip'],
      'application/zip': ['application/zip'],
    };

    if (type.mime === expectedMime) return true;
    if (mimeFamily[expectedMime]?.includes(type.mime)) return true;

    return false;
  } catch {
    return false;
  }
}
