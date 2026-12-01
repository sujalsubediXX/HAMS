import multer from "multer";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../uploads");
const extensionsByMime = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: async (_req, _file, cb) => {
    try {
      await mkdir(uploadDirectory, { recursive: true });
      cb(null, uploadDirectory);
    } catch (error) {
      cb(error);
    }
  },
  filename: (_req, file, cb) => {
    cb(null, `${randomUUID()}${extensionsByMime[file.mimetype]}`);
  },
});

export const Upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!extensionsByMime[file.mimetype]) {
      return cb(new Error("Only JPEG, PNG, and WebP images are allowed."));
    }
    return cb(null, true);
  },
});
