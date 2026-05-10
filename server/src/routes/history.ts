import { Router, Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { UPLOAD_DIR } from '../config.js';

const router = Router();

const HISTORY_FILE = path.join(UPLOAD_DIR, 'history.json');

export type HistoryItem = {
  id: string;
  imageUrl: string;
  variants: Record<string, string>;
  prompt: string;
  templateId?: string;
  createdAt: string;
};

async function readHistory(): Promise<HistoryItem[]> {
  try {
    const raw = await fs.readFile(HISTORY_FILE, 'utf-8');
    return JSON.parse(raw) as HistoryItem[];
  } catch {
    return [];
  }
}

async function writeHistory(items: HistoryItem[]): Promise<void> {
  await fs.writeFile(HISTORY_FILE, JSON.stringify(items, null, 2), 'utf-8');
}

export async function addHistoryItem(item: HistoryItem): Promise<void> {
  const history = await readHistory();
  history.unshift(item);
  await writeHistory(history);
}

router.get('/', async (req: Request, res: Response) => {
  try {
    const limit = parseInt((req.query.limit as string) ?? '20', 10);
    const offset = parseInt((req.query.offset as string) ?? '0', 10);

    const history = await readHistory();
    const paginated = history.slice(offset, offset + limit);

    res.json({
      items: paginated,
      total: history.length,
      limit,
      offset,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to read history' });
  }
});

export default router;
