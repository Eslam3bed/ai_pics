import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config.js';
import { saveFile } from '../services/storage.service.js';
import { generateVariants } from '../services/image-variant.service.js';

const router = Router();

const upload = multer({
  limits: { fileSize: config.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

router.post(
  '/',
  upload.single('image'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.file) {
        res.status(400).json({ error: 'No image file provided' });
        return;
      }

      const ext = req.file.originalname.split('.').pop() ?? 'bin';
      const key = `${uuidv4()}.${ext}`;
      const buffer = req.file.buffer;

      const url = await saveFile(key, buffer, req.file.mimetype);

      // Fire-and-forget variant generation
      generateVariants(key, buffer).catch((err) => {
        console.warn('[upload] Variant generation failed:', err);
      });

      res.status(201).json({
        key,
        url,
        variants: {},
      });
    } catch (err) {
      next(err);
    }
  },
);

export default router;
