import { Router, Request, Response } from 'express';
import { configStatus } from '../config.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const status = configStatus.valid ? 'ok' : 'misconfigured';

  res.status(configStatus.valid ? 200 : 503).json({
    status,
    errors: configStatus.errors,
    envFile: configStatus.valid
      ? undefined
      : 'Copy .env.example to .env and fill in the required values',
    vars: configStatus.vars,
  });
});

export default router;
