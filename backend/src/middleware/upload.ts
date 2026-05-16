import multer from 'multer';
import path from 'path';
import { Request } from 'express';
import { BadRequestError } from '../utils/errors';
import { UPLOAD } from '../constants';

const storage = multer.memoryStorage();

const imageFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
): void => {
  if (UPLOAD.ALLOWED_IMAGE_TYPES.includes(file.mimetype as never)) {
    cb(null, true);
  } else {
    cb(
      new BadRequestError(
        `Invalid image type. Allowed: ${UPLOAD.ALLOWED_IMAGE_TYPES.join(', ')}`,
      ),
    );
  }
};

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
): void => {
  if (UPLOAD.ALLOWED_FILE_TYPES.includes(file.mimetype as never)) {
    cb(null, true);
  } else {
    cb(
      new BadRequestError(
        `Invalid file type. Allowed: ${UPLOAD.ALLOWED_FILE_TYPES.join(', ')}`,
      ),
    );
  }
};

export const uploadImage = multer({
  storage,
  fileFilter: imageFilter,
  limits: { fileSize: UPLOAD.MAX_IMAGE_SIZE },
});

export const uploadFile = multer({
  storage,
  fileFilter,
  limits: { fileSize: UPLOAD.MAX_FILE_SIZE },
});

/**
 * Get file extension from original name.
 */
export const getFileExtension = (filename: string): string => {
  return path.extname(filename).toLowerCase();
};
