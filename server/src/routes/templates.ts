import { Router, Request, Response } from 'express';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const templatesData: Template[] = require('../data/templates.json');

export type Template = {
  id: string;
  name: string;
  category: string;
  ratio: string;
  thumbnail: string;
  prompt: string;
  suggestions: string[];
  builtIn: boolean;
};

// In-memory store (initialized from JSON, user templates accumulate per session)
const templates: Template[] = [...templatesData];

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(templates);
});

router.post('/', (req: Request, res: Response) => {
  const { name, category, ratio, thumbnail, prompt, suggestions } = req.body as Partial<Template>;

  if (!name || !prompt) {
    res.status(400).json({ error: 'name and prompt are required' });
    return;
  }

  const newTemplate: Template = {
    id: String(Date.now()),
    name,
    category: category ?? 'custom',
    ratio: ratio ?? '1:1',
    thumbnail: thumbnail ?? '',
    prompt,
    suggestions: suggestions ?? [],
    builtIn: false,
  };

  templates.push(newTemplate);
  res.status(201).json(newTemplate);
});

export default router;
