import { Router, Request, Response } from 'express';
import { configStatus } from '../config.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json({
    status: configStatus.valid ? 'ok' : 'misconfigured',
    errors: configStatus.errors,
    envFile: '.env.example is available in the project root. Copy it to .env and fill in your values.',
    vars: configStatus.vars,
  });
});

export default router;
