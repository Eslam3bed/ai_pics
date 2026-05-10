import { Router, Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getProvider } from '../services/provider.factory.js';
import { saveFile } from '../services/storage.service.js';
import { generateVariants } from '../services/image-variant.service.js';
import { addHistoryItem } from './history.js';

const router = Router();

router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { prompt, referenceImage, templateId } = req.body as {
      prompt?: string;
      referenceImage?: string; // base64 encoded
      templateId?: string;
    };

    if (!prompt) {
      res.status(400).json({ error: 'prompt is required' });
      return;
    }

    // Convert base64 referenceImage to Buffer if provided
    let referenceBuffer: Buffer | undefined;
    if (referenceImage) {
      // Strip data URI prefix if present (e.g. "data:image/png;base64,...")
      const base64Data = referenceImage.replace(/^data:[^;]+;base64,/, '');
      referenceBuffer = Buffer.from(base64Data, 'base64');
    }

    const provider = await getProvider();
    const imageBuffer = await provider.generate(prompt, referenceBuffer);

    const id = uuidv4();
    const key = `${id}.png`;

    const imageUrl = await saveFile(key, imageBuffer, 'image/png');

    // Fire-and-forget variant generation
    const variantsPromise = generateVariants(key, imageBuffer).catch((err) => {
      console.warn('[generate] Variant generation failed:', err);
      return {} as Record<string, string>;
    });

    // We await variants before responding so we can include them
    const variants = await variantsPromise;

    const createdAt = new Date().toISOString();

    const historyItem = {
      id,
      imageUrl,
      variants,
      prompt,
      templateId,
      createdAt,
    };

    // Fire-and-forget history write
    addHistoryItem(historyItem).catch((err) => {
      console.warn('[generate] History write failed:', err);
    });

    res.status(201).json(historyItem);
  } catch (err) {
    next(err);
  }
});

export default router;
