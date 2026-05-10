# ES Picture Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first AI image generation app with template-driven onboarding wizard, progressive image loading, and dual AI provider support (OpenAI / Gemini).

**Architecture:** Monorepo with `client/` (React + Vite + TypeScript + Tailwind) and `server/` (Node + Express + TypeScript). Server stores data in JSON files and images on local disk. Server boots even without `.env` and surfaces config diagnostics via `/api/health`. Frontend shows a helpful error page when config is missing.

**Tech Stack:** React 18, Vite, TypeScript, Tailwind CSS, Node.js, Express, sharp, OpenAI SDK, Google Generative AI SDK

**Spec:** `docs/superpowers/specs/2026-05-10-es-picture-design.md`

---

## Task 1: Project Scaffolding

**Files:**
- Create: `package.json` (root)
- Create: `client/package.json`
- Create: `client/vite.config.ts`
- Create: `client/tsconfig.json`
- Create: `client/tsconfig.node.json`
- Create: `client/index.html`
- Create: `client/postcss.config.js`
- Create: `client/tailwind.config.ts`
- Create: `client/src/main.tsx`
- Create: `client/src/App.tsx`
- Create: `client/src/index.css`
- Create: `server/package.json`
- Create: `server/tsconfig.json`
- Create: `.env.example`
- Create: `.gitignore`

- [ ] **Step 1: Initialize root package.json**

```json
{
  "name": "es-picture",
  "private": true,
  "scripts": {
    "dev": "concurrently \"npm run dev:server\" \"npm run dev:client\"",
    "dev:client": "cd client && npm run dev",
    "dev:server": "cd server && npm run dev",
    "build": "cd client && npm run build && cd ../server && npm run build",
    "install:all": "cd client && npm install && cd ../server && npm install"
  },
  "devDependencies": {
    "concurrently": "^9.1.2"
  }
}
```

- [ ] **Step 2: Scaffold the Vite React client**

Run:
```bash
cd /Users/eslam/workspace/es_picture
npm create vite@latest client -- --template react-ts
```

- [ ] **Step 3: Install client dependencies**

Run:
```bash
cd /Users/eslam/workspace/es_picture/client
npm install clsx tailwind-merge
npm install -D tailwindcss @tailwindcss/vite
```

- [ ] **Step 4: Configure Tailwind via Vite plugin**

`client/vite.config.ts`:
```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
});
```

`client/src/index.css`:
```css
@import "tailwindcss";

@theme {
  --color-bg-primary: #09090d;
  --color-bg-secondary: #111118;
  --color-bg-tertiary: #1a1a26;
  --color-bg-card: #13131c;
  --color-bg-hover: #1c1c2c;
  --color-border: #232336;
  --color-text-primary: #eae8f2;
  --color-text-secondary: #908caa;
  --color-text-muted: #5c587a;
  --color-accent: #6c5ce7;
  --color-accent-hover: #7c6ef7;
  --color-accent-glow: rgba(108, 92, 231, 0.25);
  --color-accent-soft: rgba(108, 92, 231, 0.08);
  --color-success: #00d2a0;
  --color-success-soft: rgba(0, 210, 160, 0.1);
  --color-danger: #ff6b81;
  --font-family-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, sans-serif;
}

body {
  @apply bg-bg-primary text-text-primary font-sans antialiased;
}
```

- [ ] **Step 5: Create minimal App.tsx entry**

`client/src/App.tsx`:
```tsx
export default function App() {
  return (
    <div className="min-h-dvh flex items-center justify-center">
      <p className="text-text-secondary">ES Picture loading...</p>
    </div>
  );
}
```

`client/src/main.tsx`:
```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 6: Scaffold the Express server**

Run:
```bash
mkdir -p /Users/eslam/workspace/es_picture/server/src/{routes,services,middleware,data}
mkdir -p /Users/eslam/workspace/es_picture/server/uploads
```

`server/package.json`:
```json
{
  "name": "es-picture-server",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "start": "node dist/index.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.7",
    "express": "^5.1.0",
    "multer": "^1.4.5-lts.2",
    "sharp": "^0.34.1",
    "openai": "^5.1.0",
    "@google/generative-ai": "^0.24.0",
    "uuid": "^11.1.0"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.2",
    "@types/multer": "^1.4.12",
    "@types/uuid": "^10.0.0",
    "tsx": "^4.19.4",
    "typescript": "^5.8.3"
  }
}
```

`server/tsconfig.json`:
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "esModuleInterop": true,
    "strict": true,
    "outDir": "dist",
    "rootDir": "src",
    "resolveJsonModule": true,
    "declaration": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

- [ ] **Step 7: Create .env.example and .gitignore**

`.env.example`:
```env
# ─── REQUIRED ───────────────────────────────────────
# At least one AI provider key is mandatory.

AI_PROVIDER=openai                  # REQUIRED: "openai" or "gemini"
OPENAI_API_KEY=                     # REQUIRED if AI_PROVIDER=openai
GEMINI_API_KEY=                     # REQUIRED if AI_PROVIDER=gemini
GEMINI_PROJECT_ID=                  # REQUIRED if AI_PROVIDER=gemini

# ─── OPTIONAL ───────────────────────────────────────

PORT=3001                           # Server port (default: 3001)
IMAGE_RESOLUTION=720                # Output resolution in px (default: 720)
UPLOAD_DIR=./uploads                # Image storage path (default: ./uploads)
MAX_FILE_SIZE_MB=20                 # Max upload size in MB (default: 20)
```

`.gitignore`:
```
node_modules/
dist/
.env
server/uploads/*
!server/uploads/.gitkeep
client/dist/
*.tsbuildinfo
```

Create `server/uploads/.gitkeep` (empty file).

- [ ] **Step 8: Install all dependencies and verify both dev servers start**

Run:
```bash
cd /Users/eslam/workspace/es_picture
npm install
cd client && npm install
cd ../server && npm install
```

- [ ] **Step 9: Commit**

```bash
git init
git add -A
git commit -m "chore: scaffold monorepo with Vite React client and Express server"
```

---

## Task 2: Server Config, Env Validation, and Health Endpoint

**Files:**
- Create: `server/src/config.ts`
- Create: `server/src/middleware/env-guard.ts`
- Create: `server/src/middleware/error.ts`
- Create: `server/src/routes/health.ts`
- Create: `server/src/index.ts`

- [ ] **Step 1: Create config.ts with env validation**

`server/src/config.ts`:
```typescript
import 'dotenv/config';

interface EnvVarDef {
  name: string;
  required: boolean | ((env: NodeJS.ProcessEnv) => boolean);
  description: string;
  defaultValue?: string;
}

const ENV_SCHEMA: EnvVarDef[] = [
  { name: 'AI_PROVIDER', required: true, description: 'AI provider: "openai" or "gemini"' },
  { name: 'OPENAI_API_KEY', required: (env) => env.AI_PROVIDER === 'openai', description: 'OpenAI API key (required when AI_PROVIDER=openai)' },
  { name: 'GEMINI_API_KEY', required: (env) => env.AI_PROVIDER === 'gemini', description: 'Google Gemini API key (required when AI_PROVIDER=gemini)' },
  { name: 'GEMINI_PROJECT_ID', required: (env) => env.AI_PROVIDER === 'gemini', description: 'Google Cloud project ID (required when AI_PROVIDER=gemini)' },
  { name: 'PORT', required: false, description: 'Server port', defaultValue: '3001' },
  { name: 'IMAGE_RESOLUTION', required: false, description: 'Output image resolution in px', defaultValue: '720' },
  { name: 'UPLOAD_DIR', required: false, description: 'Image storage directory', defaultValue: './uploads' },
  { name: 'MAX_FILE_SIZE_MB', required: false, description: 'Max upload file size in MB', defaultValue: '20' },
];

export interface ConfigStatus {
  valid: boolean;
  errors: string[];
  vars: Array<{
    name: string;
    required: boolean;
    set: boolean;
    description: string;
    default?: string;
  }>;
}

function validateEnv(): ConfigStatus {
  const errors: string[] = [];
  const vars = ENV_SCHEMA.map((def) => {
    const isRequired = typeof def.required === 'function' ? def.required(process.env) : def.required;
    const isSet = !!process.env[def.name];
    if (isRequired && !isSet) {
      errors.push(`${def.name} is required. ${def.description}.`);
    }
    return {
      name: def.name,
      required: isRequired,
      set: isSet,
      description: def.description,
      default: def.defaultValue,
    };
  });
  return { valid: errors.length === 0, errors, vars };
}

export const configStatus = validateEnv();

function envOrDefault(name: string, fallback: string): string {
  return process.env[name] || fallback;
}

export const config = {
  AI_PROVIDER: (process.env.AI_PROVIDER || 'openai') as 'openai' | 'gemini',
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_PROJECT_ID: process.env.GEMINI_PROJECT_ID || '',
  PORT: parseInt(envOrDefault('PORT', '3001'), 10),
  IMAGE_RESOLUTION: parseInt(envOrDefault('IMAGE_RESOLUTION', '720'), 10),
  UPLOAD_DIR: envOrDefault('UPLOAD_DIR', './uploads'),
  MAX_FILE_SIZE_MB: parseInt(envOrDefault('MAX_FILE_SIZE_MB', '20'), 10),
};
```

- [ ] **Step 2: Create env-guard middleware**

`server/src/middleware/env-guard.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';
import { configStatus } from '../config.js';

export function envGuard(req: Request, res: Response, next: NextFunction): void {
  if (configStatus.valid) {
    next();
    return;
  }
  res.status(503).json({
    error: 'Server is misconfigured. Check /api/health for details.',
    healthUrl: '/api/health',
  });
}
```

- [ ] **Step 3: Create error middleware**

`server/src/middleware/error.ts`:
```typescript
import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction): void {
  console.error('[Error]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
}
```

- [ ] **Step 4: Create health route**

`server/src/routes/health.ts`:
```typescript
import { Router } from 'express';
import { configStatus } from '../config.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    status: configStatus.valid ? 'ok' : 'misconfigured',
    errors: configStatus.errors,
    envFile: '.env.example is available in the project root. Copy it to .env and fill in your values.',
    vars: configStatus.vars,
  });
});

export default router;
```

- [ ] **Step 5: Create Express app entry**

`server/src/index.ts`:
```typescript
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { config, configStatus } from './config.js';
import { errorHandler } from './middleware/error.js';
import { envGuard } from './middleware/env-guard.js';
import healthRouter from './routes/health.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '50mb' }));

// Ensure upload directory exists
const uploadDir = path.resolve(config.UPLOAD_DIR);
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Health endpoint (always available, even when misconfigured)
app.use('/api/health', healthRouter);

// Guard all other API routes
app.use('/api', envGuard);

// Serve uploaded files
app.use('/api/upload/serve', express.static(uploadDir, {
  maxAge: '3d',
  immutable: true,
}));

app.use(errorHandler);

app.listen(config.PORT, () => {
  console.log(`[ES Picture] Server running on http://localhost:${config.PORT}`);
  if (!configStatus.valid) {
    console.warn('[ES Picture] WARNING: Server is misconfigured.');
    configStatus.errors.forEach((e) => console.warn(`  - ${e}`));
    console.warn('[ES Picture] Copy .env.example to .env and fill in your values.');
  }
});
```

- [ ] **Step 6: Verify server starts without .env**

Run:
```bash
cd /Users/eslam/workspace/es_picture/server && npx tsx src/index.ts
```
Expected: Server starts, prints warnings about missing config, responds to `GET /api/health` with `misconfigured` status.

- [ ] **Step 7: Commit**

```bash
git add server/src/config.ts server/src/middleware/ server/src/routes/health.ts server/src/index.ts
git commit -m "feat: server config validation, health endpoint, env-guard middleware"
```

---

## Task 3: Server Storage and Upload Route

**Files:**
- Create: `server/src/services/storage.service.ts`
- Create: `server/src/services/image-variant.service.ts`
- Create: `server/src/routes/upload.ts`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Create storage service**

`server/src/services/storage.service.ts`:
```typescript
import fs from 'fs/promises';
import path from 'path';
import { config } from '../config.js';

const uploadDir = path.resolve(config.UPLOAD_DIR);

export async function saveFile(key: string, buffer: Buffer, contentType: string): Promise<string> {
  const filePath = path.join(uploadDir, key);
  await fs.writeFile(filePath, buffer);
  return `/api/upload/serve/${key}`;
}

export async function readFile(key: string): Promise<Buffer> {
  const filePath = path.join(uploadDir, key);
  return fs.readFile(filePath);
}

export async function fileExists(key: string): Promise<boolean> {
  try {
    await fs.access(path.join(uploadDir, key));
    return true;
  } catch {
    return false;
  }
}
```

- [ ] **Step 2: Create image variant service**

`server/src/services/image-variant.service.ts`:
```typescript
import sharp from 'sharp';
import { saveFile } from './storage.service.js';

interface VariantTier {
  label: string;
  maxWidth: number;
  quality: number;
}

const VARIANT_TIERS: readonly VariantTier[] = [
  { label: '1px', maxWidth: 1, quality: 20 },
  { label: '10kb', maxWidth: 64, quality: 40 },
  { label: '100kb', maxWidth: 480, quality: 60 },
  { label: '720p', maxWidth: 1280, quality: 82 },
];

export function variantKeyFor(originalKey: string, label: string): string {
  const dot = originalKey.lastIndexOf('.');
  const stem = dot === -1 ? originalKey : originalKey.slice(0, dot);
  return `${stem}.${label}.webp`;
}

async function generateOne(baseKey: string, buffer: Buffer, tier: VariantTier): Promise<void> {
  const out = await sharp(buffer)
    .rotate()
    .resize(tier.maxWidth, null, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: tier.quality, effort: 4 })
    .toBuffer();

  const key = variantKeyFor(baseKey, tier.label);
  await saveFile(key, out, 'image/webp');
}

export async function generateVariants(baseKey: string, buffer: Buffer): Promise<void> {
  const results = await Promise.allSettled(
    VARIANT_TIERS.map((tier) => generateOne(baseKey, buffer, tier)),
  );
  results.forEach((r, i) => {
    if (r.status === 'rejected') {
      console.warn(`Variant ${VARIANT_TIERS[i].label} failed for ${baseKey}: ${r.reason}`);
    }
  });
}
```

- [ ] **Step 3: Create upload route**

`server/src/routes/upload.ts`:
```typescript
import { Router } from 'express';
import multer from 'multer';
import { v4 as uuid } from 'uuid';
import path from 'path';
import { config } from '../config.js';
import { saveFile } from '../services/storage.service.js';
import { generateVariants, variantKeyFor } from '../services/image-variant.service.js';

const upload = multer({
  limits: { fileSize: config.MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp'];
    cb(null, allowed.includes(file.mimetype));
  },
});

const router = Router();

router.post('/', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded or invalid file type.' });
      return;
    }

    const ext = path.extname(req.file.originalname) || '.png';
    const key = `${uuid()}${ext}`;
    const url = await saveFile(key, req.file.buffer, req.file.mimetype);

    // Fire-and-forget variant generation
    generateVariants(key, req.file.buffer).catch((err) =>
      console.error('Variant generation failed:', err),
    );

    const variants = {
      '1px': `/api/upload/serve/${variantKeyFor(key, '1px')}`,
      '10kb': `/api/upload/serve/${variantKeyFor(key, '10kb')}`,
      '100kb': `/api/upload/serve/${variantKeyFor(key, '100kb')}`,
      '720p': `/api/upload/serve/${variantKeyFor(key, '720p')}`,
      original: url,
    };

    res.json({ key, url, variants });
  } catch (err) {
    next(err);
  }
});

export default router;
```

- [ ] **Step 4: Register upload route in index.ts**

Add to `server/src/index.ts`, after the env-guard line:

```typescript
import uploadRouter from './routes/upload.js';

// After app.use('/api', envGuard);
app.use('/api/upload', uploadRouter);
```

Also move the static serve AFTER the upload route so POST `/api/upload` is matched before the static handler. The static serve line should use a sub-path:

```typescript
app.use('/api/upload/serve', express.static(uploadDir, {
  maxAge: '3d',
  immutable: true,
}));
```

- [ ] **Step 5: Commit**

```bash
git add server/src/services/ server/src/routes/upload.ts server/src/index.ts
git commit -m "feat: storage service, image variant generation, upload route"
```

---

## Task 4: Server Templates and History Routes

**Files:**
- Create: `server/src/data/templates.json`
- Create: `server/src/routes/templates.ts`
- Create: `server/src/routes/history.ts`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Create templates.json with all 12 templates**

`server/src/data/templates.json`:
```json
[
  {
    "id": 1,
    "name": "Magazine Annotations",
    "category": "editorial",
    "ratio": "9:16",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-images-2-0-prompts-3.png",
    "prompt": "Take the photo I uploaded and add aesthetic handwritten annotations around the subject in Arabic.\n\nAdd a mix of:\n- Short captions and small notes pointing to the subject's outfit, accessories, hair, and overall mood\n- 3-4 thin arrows or curved lines connecting notes to specific parts of the photo\n- A few small doodles (tiny stars, hearts, dots, coffee cup sketch, music notes, small plant doodle)\n- 2-3 longer journal-style sentences in the empty space, like a diary entry\n- Color callout notes with arrows (e.g., \"this shade >>\")\n- Mood/vibe labels in small decorative frames\n- Small numbered lists or bullet points as margin notes\n- A mini playlist tracklist in one corner\n- A perfume bottle or book sketch near the collar area\n\nStyle direction:\n- Use a thin, hand-drawn pen line in soft white, cream, or light pink, with very light shadows so the writing feels like it was actually drawn on a printed photo\n- Keep the handwriting natural and slightly imperfect, but neat\n- Use modern, minimal Arabic handwriting (think Naskh or a soft modern script)\n- Place annotations in the empty/negative space around the subject — never cover the face\n\nKeep the subject's face, skin tone, outfit, and original lighting completely unchanged. Add a soft warm grain so the final image looks like a printed magazine page.\n\nOutput a single finished image with the handwritten annotations already embedded.\nMake sure the final image is in a 9:16 aspect ratio.",
    "suggestions": ["Add a coffee stain doodle in the corner", "Include a mini playlist tracklist", "Add perfume bottle sketch near collar", "Write a short poetry line in the margin", "Add mood labels in decorative frames", "Include small numbered style tips"],
    "builtIn": true
  },
  {
    "id": 2,
    "name": "Vintage Polaroid",
    "category": "portrait",
    "ratio": "3:4",
    "thumbnail": "https://images.media.io/ai-effects/instagram-flash-1.png",
    "prompt": "Turn the uploaded photo into a vintage Polaroid-style portrait. Keep both the face(s) and body proportions exactly as in the original — do not change identity.\n\nApply:\n- Soft on-camera flash, slight overexposure on faces\n- Faded warm tones (yellow + magenta cast), subtle film grain, light bloom in highlights\n- A thick white Polaroid border with a small handwritten caption at the bottom\n- A casual intimate pose, natural relaxed expression, indoor warm light or golden hour\n\nOutput a single image, 3:4 ratio, finished and ready to share.",
    "suggestions": ["Add a handwritten date at the bottom", "Include light leak from the left side", "Make it look slightly overexposed", "Add a second Polaroid at a slight angle"],
    "builtIn": true
  },
  {
    "id": 3,
    "name": "3D Action Figure",
    "category": "fun",
    "ratio": "1:1",
    "thumbnail": "https://images.media.io/images2025/modal/ai-toybox.png",
    "prompt": "Create a photo of me as a realistic 3D action figure toy, displayed inside transparent plastic blister packaging on a cardboard backer.\n\nRequirements:\n- Full body figurine with my face from the uploaded photo (preserve identity exactly)\n- Cardboard backer with my name printed in bold at the top\n- Include 3-4 plastic accessory pieces in the blister\n- Studio product-shot lighting, soft shadows\n- Square 1:1 ratio, sharp focus, toy-store realism\n\nOutput the finished packaged figurine as a single image.",
    "suggestions": ["Add a laptop as an accessory", "Include a coffee cup accessory", "Add sunglasses as a removable piece", "Include a miniature phone accessory", "Add a pet companion figure"],
    "builtIn": true
  },
  {
    "id": 4,
    "name": "Vogue Cover",
    "category": "editorial",
    "ratio": "3:4",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-images-2-0-prompts-7.png",
    "prompt": "Design a luxury fashion magazine cover using the uploaded photo as the subject.\n\nLayout:\n- VOGUE masthead at the top in classic serif\n- Cover headline across the lower third in elegant small caps\n- 3 secondary cover lines along the left margin\n- Issue date and barcode bottom-right\n\nPhoto treatment:\n- Studio portrait lighting, sharp eyes, slight contrast boost\n- Preserve the subject's exact facial identity\n- Solid neutral or pastel background\n\nOutput a single 3:4 magazine cover, print-ready quality.",
    "suggestions": ["Use ELLE instead of VOGUE masthead", "Add gold foil effect on the title", "Use a pastel pink background", "Include a 'Best Dressed' cover line"],
    "builtIn": true
  },
  {
    "id": 5,
    "name": "Studio Ghibli",
    "category": "artistic",
    "ratio": "3:2",
    "thumbnail": "https://images.media.io/images2025/modal/photo-to-anime.png",
    "prompt": "Reimagine the uploaded photo in the style of Studio Ghibli (Hayao Miyazaki).\n\nApply:\n- Soft watercolor textures, hand-painted feel, gentle outlines\n- Warm pastoral color palette — sky blues, sunlit greens, peach skin tones\n- Slight wind-in-the-hair motion\n- Cinematic background detail (clouds, distant hills)\n- Preserve the recognizable composition and clothing\n\nOutput a single illustrated image, 3:2 ratio, no text.",
    "suggestions": ["Add Totoro peeking in the background", "Include floating dust motes / spirits", "Set it during golden hour sunset", "Add a cat companion in the scene"],
    "builtIn": true
  },
  {
    "id": 6,
    "name": "Magazine Collage",
    "category": "artistic",
    "ratio": "4:5",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-collage-prompt-2.png",
    "prompt": "Using the uploaded photo as the central subject, create a vintage magazine collage:\n\n- Sepia tones mixed with muted earth colors\n- Torn paper edges around each cutout layer\n- Analog textures: paper grain, fold creases, masking-tape strips\n- Mix in retro fashion model fragments, classic editorial typography\n- Layered composition — 5-7 overlapping pieces with soft shadows\n\nOutput a single composite image, 4:5 ratio, ultra detailed.",
    "suggestions": ["Add vintage flower cutouts", "Include retro typography snippets", "Add masking tape holding pieces together", "Include a hand-drawn border frame"],
    "builtIn": true
  },
  {
    "id": 7,
    "name": "Color Analysis",
    "category": "analysis",
    "ratio": "4:5",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-trending-prompts-46.png",
    "prompt": "Create a personal color analysis graphic using the uploaded portrait.\n\n- Show 4 seasonal palettes side by side: Spring, Summer, Autumn, Winter\n- Apply each palette as a clothing-color overlay (4 mini portraits in a 2x2 grid)\n- Highlight the best-matching season with a \"BEST\" tag\n- Include 5 color swatches under each portrait\n- Clean, modern UI infographic layout\n\nOutput a single 4:5 graphic.",
    "suggestions": ["Focus on warm tones only", "Add jewelry color suggestions", "Include hair color recommendations", "Add makeup palette suggestions"],
    "builtIn": true
  },
  {
    "id": 8,
    "name": "Hairstyle Grid",
    "category": "analysis",
    "ratio": "4:5",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-trending-prompts-47.png",
    "prompt": "Create a hairstyle analysis graphic using the uploaded portrait.\n\n- Detect face shape and show 4 hairstyle options in a 2x2 grid\n- Apply realistic hair transformation while preserving face identity\n- Highlight the best-matching style with \"BEST FIT\" label\n- Add a face-shape tag at the top\n- Clean infographic layout\n\nOutput a single 4:5 graphic.",
    "suggestions": ["Include bangs vs no-bangs comparison", "Add hair color variations", "Show curly hair options", "Include an updo/bun option"],
    "builtIn": true
  },
  {
    "id": 9,
    "name": "B&W Cinematic",
    "category": "portrait",
    "ratio": "3:2",
    "thumbnail": "https://images.media.io/ai-effects/black-and-white-couple-photo-1.png",
    "prompt": "Reimagine the uploaded photo as a classic Hollywood black-and-white cinematic still.\n\n- 1950s film photography aesthetic\n- High contrast lighting, deep shadows, soft highlights on faces\n- Slight film grain, subtle vignette\n- Elegant, timeless composition — preserve the subject's exact face and pose\n- No text, no border\n\nOutput a single 3:2 image.",
    "suggestions": ["Add rain drops on a window effect", "Include cigarette smoke wisps", "Make it more film noir with harder shadows", "Add a subtle spotlight effect"],
    "builtIn": true
  },
  {
    "id": 10,
    "name": "Aura Farm",
    "category": "editorial",
    "ratio": "4:5",
    "thumbnail": "https://images.media.io/ai-effects/gemini-ai-aura-farm-photo-1.png",
    "prompt": "Create a refined editorial portrait using the uploaded photo. Blend human and animal presence as symbolic forms.\n\n- Subject: calm authoritative posture\n- Companion: a wolf standing beside them in matching tone\n- Monochrome palette, deep blacks, slight cool tint\n- Cinematic editorial lighting, deep shadows\n- Minimalist background, soft fog or smoke\n- Preserve the subject's facial identity exactly\n\nOutput a single 4:5 image, ultra detailed.",
    "suggestions": ["Use a black horse instead of wolf", "Add a falcon on the shoulder", "Use a panther companion", "Add subtle golden accents"],
    "builtIn": true
  },
  {
    "id": 11,
    "name": "Cultural Editorial",
    "category": "editorial",
    "ratio": "3:4",
    "thumbnail": "https://images.media.io/ai-effects/chatgpt-images-2-0-prompts-12.png",
    "prompt": "Transform the uploaded photo into an ultra-realistic editorial portrait wearing a classic red silk saree with golden zari embroidery.\n\n- Preserve the subject's exact facial identity, skin texture, and proportions\n- Studio DSLR lighting, soft shadows, sharp fabric detail\n- High-detail fabric folds, realistic drape, matching jewelry\n- Editorial fashion-magazine framing, neutral background\n\nOutput a single 3:4 image, ultra-realistic, fashion editorial style.",
    "suggestions": ["Use a black abaya with silver thread instead", "Change to a pastel chiffon saree", "Add traditional gold jewelry", "Use a kimono instead"],
    "builtIn": true
  },
  {
    "id": 12,
    "name": "Film Grain",
    "category": "portrait",
    "ratio": "3:4",
    "thumbnail": "https://images.media.io/ai-effects/instagram-flash-5.png",
    "prompt": "Apply an \"anti-AI\" film aesthetic to the uploaded photo so it looks like it was shot on a real disposable camera.\n\nAdd:\n- Heavy 35mm film grain\n- Slight motion blur and softness\n- Yellow-green or warm orange light leak from one corner\n- Slightly crushed blacks, faded highlights\n- Subtle date stamp in red bottom-right\n- One small lens dust speck visible\n- Flat low-contrast color, like a scanned negative\n\nPreserve the subject's face and pose exactly. No retouching.\n\nOutput a single 3:4 image — should feel imperfect, human.",
    "suggestions": ["Add a VHS tracking line effect", "Include a red-eye flash effect", "Make it look like a scanned print", "Add a thumb-over-lens shadow in corner"],
    "builtIn": true
  }
]
```

- [ ] **Step 2: Create templates route**

`server/src/routes/templates.ts`:
```typescript
import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '..', 'data', 'templates.json');

async function readTemplates(): Promise<unknown[]> {
  const raw = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(raw);
}

async function writeTemplates(templates: unknown[]): Promise<void> {
  await fs.writeFile(DATA_PATH, JSON.stringify(templates, null, 2));
}

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const templates = await readTemplates();
    res.json(templates);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const templates = await readTemplates();
    const newTemplate = {
      id: Date.now(),
      name: req.body.name,
      category: req.body.category || 'custom',
      ratio: req.body.ratio || '1:1',
      thumbnail: req.body.thumbnailUrl || null,
      prompt: req.body.prompt,
      suggestions: req.body.suggestions || [],
      builtIn: false,
    };
    templates.push(newTemplate);
    await writeTemplates(templates);
    res.status(201).json(newTemplate);
  } catch (err) {
    next(err);
  }
});

export default router;
```

- [ ] **Step 3: Create history route**

`server/src/routes/history.ts`:
```typescript
import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const HISTORY_PATH = path.join(__dirname, '..', 'data', 'history.json');

async function readHistory(): Promise<unknown[]> {
  try {
    const raw = await fs.readFile(HISTORY_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeHistory(items: unknown[]): Promise<void> {
  await fs.writeFile(HISTORY_PATH, JSON.stringify(items, null, 2));
}

export async function addHistoryItem(item: Record<string, unknown>): Promise<void> {
  const history = await readHistory();
  history.unshift(item);
  await writeHistory(history);
}

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const history = await readHistory();
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    res.json(history.slice(offset, offset + limit));
  } catch (err) {
    next(err);
  }
});

export default router;
```

- [ ] **Step 4: Register routes in index.ts**

Add to `server/src/index.ts`:

```typescript
import templatesRouter from './routes/templates.js';
import historyRouter from './routes/history.js';

// After upload route
app.use('/api/templates', templatesRouter);
app.use('/api/history', historyRouter);
```

- [ ] **Step 5: Commit**

```bash
git add server/src/data/templates.json server/src/routes/templates.ts server/src/routes/history.ts server/src/index.ts
git commit -m "feat: templates and history routes with 12 initial templates"
```

---

## Task 5: Server AI Provider Services and Generate Route

**Files:**
- Create: `server/src/services/openai.service.ts`
- Create: `server/src/services/gemini.service.ts`
- Create: `server/src/services/provider.factory.ts`
- Create: `server/src/routes/generate.ts`
- Modify: `server/src/index.ts`

- [ ] **Step 1: Define the ImageProvider interface in provider.factory.ts**

`server/src/services/provider.factory.ts`:
```typescript
import { config } from '../config.js';
import { OpenAIService } from './openai.service.js';
import { GeminiService } from './gemini.service.js';

export interface ImageProvider {
  generate(prompt: string, referenceImage?: Buffer): Promise<Buffer>;
}

let provider: ImageProvider | null = null;

export function getProvider(): ImageProvider {
  if (!provider) {
    provider = config.AI_PROVIDER === 'gemini'
      ? new GeminiService()
      : new OpenAIService();
  }
  return provider;
}
```

- [ ] **Step 2: Create OpenAI service**

`server/src/services/openai.service.ts`:
```typescript
import OpenAI from 'openai';
import { config } from '../config.js';
import type { ImageProvider } from './provider.factory.js';

export class OpenAIService implements ImageProvider {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({ apiKey: config.OPENAI_API_KEY });
  }

  async generate(prompt: string, referenceImage?: Buffer): Promise<Buffer> {
    const images: OpenAI.Images.ImageEditParams.Image[] = [];

    if (referenceImage) {
      const base64 = referenceImage.toString('base64');
      const file = new File(
        [Buffer.from(base64, 'base64')],
        'reference.png',
        { type: 'image/png' },
      );
      const response = await this.client.images.edit({
        model: 'gpt-image-1',
        image: file,
        prompt,
        size: '1024x1024',
      });
      const b64Data = response.data?.[0]?.b64_json;
      if (!b64Data) throw new Error('No image data returned from OpenAI');
      return Buffer.from(b64Data, 'base64');
    }

    const response = await this.client.images.generate({
      model: 'gpt-image-1',
      prompt,
      size: '1024x1024',
      response_format: 'b64_json',
    });

    const b64Data = response.data?.[0]?.b64_json;
    if (!b64Data) throw new Error('No image data returned from OpenAI');
    return Buffer.from(b64Data, 'base64');
  }
}
```

- [ ] **Step 3: Create Gemini service**

`server/src/services/gemini.service.ts`:
```typescript
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config.js';
import type { ImageProvider } from './provider.factory.js';

export class GeminiService implements ImageProvider {
  private client: GoogleGenerativeAI;

  constructor() {
    this.client = new GoogleGenerativeAI(config.GEMINI_API_KEY);
  }

  async generate(prompt: string, referenceImage?: Buffer): Promise<Buffer> {
    const model = this.client.getGenerativeModel({
      model: 'gemini-2.0-flash-exp',
    });

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [
      { text: prompt },
    ];

    if (referenceImage) {
      parts.unshift({
        inlineData: {
          mimeType: 'image/png',
          data: referenceImage.toString('base64'),
        },
      });
    }

    const result = await model.generateContent({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['image', 'text'],
      } as Record<string, unknown>,
    });

    const response = result.response;
    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error('No candidates returned from Gemini');
    }

    for (const part of candidates[0].content.parts) {
      if (part.inlineData) {
        return Buffer.from(part.inlineData.data, 'base64');
      }
    }

    throw new Error('No image data returned from Gemini');
  }
}
```

- [ ] **Step 4: Create generate route**

`server/src/routes/generate.ts`:
```typescript
import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { getProvider } from '../services/provider.factory.js';
import { saveFile } from '../services/storage.service.js';
import { generateVariants, variantKeyFor } from '../services/image-variant.service.js';
import { addHistoryItem } from './history.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try {
    const { prompt, referenceImage, templateId } = req.body;

    if (!prompt) {
      res.status(400).json({ error: 'prompt is required' });
      return;
    }

    const refBuffer = referenceImage
      ? Buffer.from(referenceImage, 'base64')
      : undefined;

    const provider = getProvider();
    const imageBuffer = await provider.generate(prompt, refBuffer);

    const key = `${uuid()}.png`;
    const url = await saveFile(key, imageBuffer, 'image/png');

    // Fire-and-forget variant generation
    generateVariants(key, imageBuffer).catch((err) =>
      console.error('Variant generation failed:', err),
    );

    const variants = {
      '1px': `/api/upload/serve/${variantKeyFor(key, '1px')}`,
      '10kb': `/api/upload/serve/${variantKeyFor(key, '10kb')}`,
      '100kb': `/api/upload/serve/${variantKeyFor(key, '100kb')}`,
      '720p': `/api/upload/serve/${variantKeyFor(key, '720p')}`,
      original: url,
    };

    const id = uuid();
    const createdAt = new Date().toISOString();

    const historyItem = { id, imageUrl: url, variants, prompt, templateId: templateId || null, createdAt };
    await addHistoryItem(historyItem);

    res.json(historyItem);
  } catch (err) {
    next(err);
  }
});

export default router;
```

- [ ] **Step 5: Register generate route in index.ts**

Add to `server/src/index.ts`:
```typescript
import generateRouter from './routes/generate.js';

app.use('/api/generate', generateRouter);
```

- [ ] **Step 6: Commit**

```bash
git add server/src/services/ server/src/routes/generate.ts server/src/index.ts
git commit -m "feat: AI provider services (OpenAI + Gemini) and generate route"
```

---

## Task 6: Client Shared Types, Utilities, and Hooks

**Files:**
- Create: `client/src/types/index.ts`
- Create: `client/src/lib/cn.ts`
- Create: `client/src/lib/constants.ts`
- Create: `client/src/lib/api.ts`
- Create: `client/src/lib/imageVariants.ts`
- Create: `client/src/hooks/useMediaQuery.ts`
- Create: `client/src/hooks/useToast.ts`
- Create: `client/src/hooks/useFileUpload.ts`
- Create: `client/src/hooks/useProgressiveImage.ts`

- [ ] **Step 1: Create shared types**

`client/src/types/index.ts`:
```typescript
export interface Template {
  id: number;
  name: string;
  category: string;
  ratio: string;
  thumbnail: string | null;
  prompt: string;
  suggestions: string[];
  builtIn: boolean;
}

export interface VariantUrls {
  '1px': string;
  '10kb': string;
  '100kb': string;
  '720p': string;
  original: string;
}

export interface GenerateResult {
  id: string;
  imageUrl: string;
  variants: VariantUrls;
  prompt: string;
  templateId: number | null;
  createdAt: string;
}

export interface HistoryItem extends GenerateResult {}

export interface HealthStatus {
  status: 'ok' | 'misconfigured';
  errors: string[];
  envFile: string;
  vars: Array<{
    name: string;
    required: boolean;
    set: boolean;
    description: string;
    default?: string;
  }>;
}
```

- [ ] **Step 2: Create utility files**

`client/src/lib/cn.ts`:
```typescript
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

`client/src/lib/constants.ts`:
```typescript
export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024; // 20MB
export const VARIANT_CHAIN = ['1px', '10kb', '100kb', '720p'] as const;
export const CATEGORIES = ['all', 'portrait', 'editorial', 'artistic', 'fun', 'analysis'] as const;
export type Category = (typeof CATEGORIES)[number];
```

`client/src/lib/api.ts`:
```typescript
const BASE = '';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.json();
}

export const api = {
  async get<T>(url: string): Promise<T> {
    const res = await fetch(`${BASE}${url}`);
    return handleResponse<T>(res);
  },

  async post<T>(url: string, body?: unknown): Promise<T> {
    const res = await fetch(`${BASE}${url}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    return handleResponse<T>(res);
  },

  async upload<T>(url: string, file: File): Promise<T> {
    const form = new FormData();
    form.append('file', file);
    const res = await fetch(`${BASE}${url}`, { method: 'POST', body: form });
    return handleResponse<T>(res);
  },
};
```

`client/src/lib/imageVariants.ts`:
```typescript
import { VARIANT_CHAIN } from './constants';
import type { VariantUrls } from '../types';

export function deriveVariantUrls(src: string): VariantUrls | null {
  if (!src || !src.includes('/api/upload/serve/')) return null;

  const pathPart = src.split(/[?#]/)[0];
  const dot = pathPart.lastIndexOf('.');
  const lastSlash = pathPart.lastIndexOf('/');
  if (dot === -1 || dot < lastSlash) return null;

  const stem = pathPart.slice(0, dot);

  return {
    '1px': `${stem}.1px.webp`,
    '10kb': `${stem}.10kb.webp`,
    '100kb': `${stem}.100kb.webp`,
    '720p': `${stem}.720p.webp`,
    original: src,
  };
}

export { VARIANT_CHAIN };
```

- [ ] **Step 3: Create hooks**

`client/src/hooks/useMediaQuery.ts`:
```typescript
import { useState, useEffect } from 'react';

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e: MediaQueryListEvent) => setMatches(e.matches);
    mql.addEventListener('change', handler);
    setMatches(mql.matches);
    return () => mql.removeEventListener('change', handler);
  }, [query]);

  return matches;
}
```

`client/src/hooks/useToast.ts`:
```typescript
import { useState, useCallback, useRef } from 'react';

export type ToastType = 'success' | 'error' | 'info';

interface ToastState {
  message: string;
  type: ToastType;
  visible: boolean;
}

export function useToast(duration = 2500) {
  const [toast, setToast] = useState<ToastState>({ message: '', type: 'success', visible: false });
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const show = useCallback((message: string, type: ToastType = 'success') => {
    clearTimeout(timer.current);
    setToast({ message, type, visible: true });
    timer.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, duration);
  }, [duration]);

  const dismiss = useCallback(() => {
    clearTimeout(timer.current);
    setToast((prev) => ({ ...prev, visible: false }));
  }, []);

  return { toast, show, dismiss };
}
```

`client/src/hooks/useFileUpload.ts`:
```typescript
import { useState, useCallback, useRef } from 'react';
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE_BYTES } from '../lib/constants';

interface UseFileUploadOpts {
  accept?: string[];
  maxSize?: number;
  multiple?: boolean;
}

export function useFileUpload(opts: UseFileUploadOpts = {}) {
  const {
    accept = ACCEPTED_IMAGE_TYPES,
    maxSize = MAX_FILE_SIZE_BYTES,
    multiple = false,
  } = opts;

  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const validate = useCallback((fileList: File[]): File[] => {
    const valid: File[] = [];
    for (const f of fileList) {
      if (!accept.includes(f.type)) {
        setError(`Invalid file type: ${f.type}`);
        return [];
      }
      if (f.size > maxSize) {
        setError(`File too large: ${(f.size / 1024 / 1024).toFixed(1)}MB (max ${maxSize / 1024 / 1024}MB)`);
        return [];
      }
      valid.push(f);
    }
    setError(null);
    return valid;
  }, [accept, maxSize]);

  const handleFiles = useCallback((incoming: FileList | File[]) => {
    const arr = Array.from(incoming);
    const valid = validate(multiple ? arr : arr.slice(0, 1));
    if (valid.length > 0) {
      setFiles(valid);
      // Generate preview for first file
      const url = URL.createObjectURL(valid[0]);
      setPreviewUrl(url);
    }
  }, [validate, multiple]);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const clear = useCallback(() => {
    setFiles([]);
    setError(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    if (inputRef.current) inputRef.current.value = '';
  }, [previewUrl]);

  const dragHandlers = {
    onDragOver: (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); },
    onDragLeave: () => setIsDragging(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files.length) handleFiles(e.dataTransfer.files);
    },
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) handleFiles(e.target.files);
  };

  return { files, isDragging, error, previewUrl, openPicker, clear, dragHandlers, onInputChange, inputRef };
}
```

`client/src/hooks/useProgressiveImage.ts`:
```typescript
import { useState, useEffect } from 'react';
import { deriveVariantUrls, VARIANT_CHAIN } from '../lib/imageVariants';

export function useProgressiveImage(src: string | null) {
  const [loadedIdx, setLoadedIdx] = useState(-1);

  const variants = src ? deriveVariantUrls(src) : null;

  useEffect(() => {
    if (!variants) return;
    setLoadedIdx(-1);
    let aborted = false;

    VARIANT_CHAIN.forEach((label, idx) => {
      const img = new Image();
      img.src = variants[label];
      img.onload = () => {
        if (aborted) return;
        setLoadedIdx((prev) => (idx > prev ? idx : prev));
      };
      // 404s are silently skipped
    });

    return () => { aborted = true; };
  }, [src]);

  const displaySrc = variants
    ? loadedIdx >= 0
      ? variants[VARIANT_CHAIN[loadedIdx]]
      : variants['1px']
    : src || '';

  const isSharp = loadedIdx === VARIANT_CHAIN.length - 1;
  const loadedTier = loadedIdx >= 0 ? VARIANT_CHAIN[loadedIdx] : null;

  return { displaySrc, isSharp, loadedTier };
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/types/ client/src/lib/ client/src/hooks/
git commit -m "feat: client shared types, utilities, and hooks"
```

---

## Task 7: Client UI Primitives

**Files:**
- Create: `client/src/components/ui/Spinner.tsx`
- Create: `client/src/components/ui/Button.tsx`
- Create: `client/src/components/ui/IconButton.tsx`
- Create: `client/src/components/ui/Modal.tsx`
- Create: `client/src/components/ui/Chip.tsx`
- Create: `client/src/components/ui/DropZone.tsx`
- Create: `client/src/components/ui/StepIndicator.tsx`
- Create: `client/src/components/ui/Toast.tsx`

- [ ] **Step 1: Create Spinner**

`client/src/components/ui/Spinner.tsx`:
```tsx
import { cn } from '../../lib/cn';

interface SpinnerProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizes = { sm: 'w-4 h-4 border-2', md: 'w-5 h-5 border-2', lg: 'w-8 h-8 border-3' };

export function Spinner({ className, size = 'md' }: SpinnerProps) {
  return (
    <div
      className={cn(
        'rounded-full border-border border-t-accent animate-spin',
        sizes[size],
        className,
      )}
    />
  );
}
```

- [ ] **Step 2: Create Button**

`client/src/components/ui/Button.tsx`:
```tsx
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';
import { Spinner } from './Spinner';

type Variant = 'accent' | 'ghost' | 'success' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

const variantStyles: Record<Variant, string> = {
  accent: 'bg-gradient-to-br from-accent to-purple-500 text-white hover:shadow-[0_4px_20px_var(--color-accent-glow)]',
  ghost: 'bg-bg-tertiary border border-border text-text-secondary hover:text-text-primary hover:border-accent',
  success: 'bg-success-soft border border-success/30 text-success hover:bg-success/20',
  danger: 'bg-danger/10 border border-danger/30 text-danger hover:bg-danger/20',
};

const sizeStyles: Record<Size, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-md gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-lg gap-2',
  lg: 'px-8 py-3.5 text-base rounded-xl gap-2',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'accent', size = 'md', loading, className, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 cursor-pointer',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          'active:scale-[0.98]',
          variantStyles[variant],
          sizeStyles[size],
          className,
        )}
        disabled={disabled || loading}
        {...props}
      >
        {loading && <Spinner size="sm" />}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
```

- [ ] **Step 3: Create IconButton**

`client/src/components/ui/IconButton.tsx`:
```tsx
import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  size?: 'sm' | 'md' | 'lg';
}

const sizes = { sm: 'w-8 h-8 text-sm', md: 'w-10 h-10 text-base', lg: 'w-12 h-12 text-lg' };

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = 'md', className, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        'rounded-full bg-bg-tertiary border border-border text-text-secondary',
        'hover:text-text-primary hover:border-accent',
        'flex items-center justify-center transition-all duration-200 cursor-pointer',
        'backdrop-blur-sm',
        sizes[size],
        className,
      )}
      {...props}
    />
  ),
);

IconButton.displayName = 'IconButton';
```

- [ ] **Step 4: Create Modal**

`client/src/components/ui/Modal.tsx`:
```tsx
import { useEffect, type ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Modal({ isOpen, onClose, title, children, className }: ModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-xl animate-in fade-in duration-200"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className={cn(
          'bg-bg-secondary border border-border rounded-3xl w-full max-w-[460px] overflow-hidden',
          'shadow-[0_16px_48px_rgba(0,0,0,0.5)] animate-in slide-in-from-bottom-3 duration-300',
          className,
        )}
      >
        {title && (
          <div className="flex items-center justify-between px-6 py-5 border-b border-border">
            <h3 className="text-[17px] font-bold">{title}</h3>
            <button
              onClick={onClose}
              className="text-text-muted hover:text-text-primary text-xl transition-colors cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create Chip**

`client/src/components/ui/Chip.tsx`:
```tsx
import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  icon?: ReactNode;
  className?: string;
}

export function Chip({ children, selected, onClick, icon, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium',
        'border transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap',
        selected
          ? 'bg-accent border-accent text-white'
          : 'bg-transparent border-border text-text-secondary hover:border-accent hover:text-text-primary',
        className,
      )}
    >
      {icon && <span className="text-base">{icon}</span>}
      {children}
    </button>
  );
}
```

- [ ] **Step 6: Create DropZone**

`client/src/components/ui/DropZone.tsx`:
```tsx
import { cn } from '../../lib/cn';
import { useFileUpload } from '../../hooks/useFileUpload';
import type { ReactNode } from 'react';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: string[];
  maxSize?: number;
  className?: string;
  children?: ReactNode;
}

export function DropZone({ onFiles, accept, maxSize, className, children }: DropZoneProps) {
  const { isDragging, error, dragHandlers, onInputChange, inputRef, openPicker } = useFileUpload({
    accept,
    maxSize,
  });

  const handleFiles = (e: React.DragEvent) => {
    dragHandlers.onDrop(e);
    if (e.dataTransfer.files.length) {
      onFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    onInputChange(e);
    if (e.target.files?.length) {
      onFiles(Array.from(e.target.files));
    }
  };

  return (
    <div
      className={cn(
        'border-2 border-dashed rounded-3xl p-14 text-center transition-all duration-200 cursor-pointer',
        'bg-bg-secondary',
        isDragging ? 'border-accent bg-accent-soft' : 'border-border hover:border-accent hover:bg-accent-soft',
        className,
      )}
      onDragOver={dragHandlers.onDragOver}
      onDragLeave={dragHandlers.onDragLeave}
      onDrop={handleFiles}
      onClick={openPicker}
    >
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        accept={accept?.join(',')}
        onChange={handleInput}
      />
      {children || (
        <>
          <div className="text-5xl mb-4">&#128247;</div>
          <p className="text-text-secondary text-base font-medium mb-1">Drag & drop your photo here</p>
          <p className="text-text-muted text-xs">PNG, JPG, WEBP up to 20MB</p>
          <div className="mt-5 inline-block px-7 py-3 bg-gradient-to-br from-accent to-purple-500 rounded-lg text-white text-sm font-semibold">
            Browse Files
          </div>
        </>
      )}
      {error && <p className="mt-3 text-danger text-xs">{error}</p>}
    </div>
  );
}
```

- [ ] **Step 7: Create StepIndicator**

`client/src/components/ui/StepIndicator.tsx`:
```tsx
import { cn } from '../../lib/cn';

interface StepIndicatorProps {
  steps: number;
  current: number;
  className?: string;
}

export function StepIndicator({ steps, current, className }: StepIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      {Array.from({ length: steps }, (_, i) => (
        <div
          key={i}
          className={cn(
            'h-2 rounded-full transition-all duration-300',
            i < current ? 'w-2 bg-success' : i === current ? 'w-7 bg-accent' : 'w-2 bg-border',
          )}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 8: Create Toast**

`client/src/components/ui/Toast.tsx`:
```tsx
import { cn } from '../../lib/cn';
import type { ToastType } from '../../hooks/useToast';

interface ToastProps {
  message: string;
  type: ToastType;
  visible: boolean;
}

const borderColor: Record<ToastType, string> = {
  success: 'border-success text-success',
  error: 'border-danger text-danger',
  info: 'border-accent text-accent',
};

export function Toast({ message, type, visible }: ToastProps) {
  return (
    <div
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-[2000]',
        'bg-bg-tertiary border backdrop-blur-xl rounded-full',
        'px-6 py-3 text-sm font-semibold',
        'flex items-center gap-2 shadow-lg',
        'transition-transform duration-300',
        borderColor[type],
        visible ? 'translate-y-0' : 'translate-y-28',
      )}
    >
      <span>{type === 'success' ? '\u2713' : type === 'error' ? '\u2717' : '\u2139'}</span>
      {message}
    </div>
  );
}
```

- [ ] **Step 9: Commit**

```bash
git add client/src/components/ui/
git commit -m "feat: UI primitives - Button, Modal, Chip, DropZone, StepIndicator, Toast, Spinner, IconButton"
```

---

## Task 8: Client Image Components

**Files:**
- Create: `client/src/components/images/ProgressiveImage.tsx`
- Create: `client/src/components/images/ImageGrid.tsx`

- [ ] **Step 1: Create ProgressiveImage**

`client/src/components/images/ProgressiveImage.tsx`:
```tsx
import { cn } from '../../lib/cn';
import { useProgressiveImage } from '../../hooks/useProgressiveImage';

interface ProgressiveImageProps {
  src: string | null;
  alt: string;
  className?: string;
}

export function ProgressiveImage({ src, alt, className }: ProgressiveImageProps) {
  const { displaySrc, isSharp } = useProgressiveImage(src);

  if (!src) {
    return (
      <div className={cn('bg-bg-tertiary flex items-center justify-center text-text-muted text-xs', className)}>
        No image
      </div>
    );
  }

  // For external URLs (thumbnails), render directly
  const isExternal = src.startsWith('http');
  if (isExternal) {
    return <img src={src} alt={alt} className={className} loading="lazy" />;
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      className={cn(
        'transition-[filter,opacity] duration-500 ease-out',
        !isSharp && 'blur-md scale-105',
        className,
      )}
    />
  );
}
```

- [ ] **Step 2: Create ImageGrid**

`client/src/components/images/ImageGrid.tsx`:
```tsx
import { cn } from '../../lib/cn';
import type { ReactNode } from 'react';

interface ImageGridProps {
  children: ReactNode;
  className?: string;
}

export function ImageGrid({ children, className }: ImageGridProps) {
  return (
    <div className={cn(
      'grid gap-3.5',
      'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3',
      className,
    )}>
      {children}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/components/images/
git commit -m "feat: ProgressiveImage and ImageGrid components"
```

---

## Task 9: Client Template Components

**Files:**
- Create: `client/src/components/templates/TemplateCard.tsx`
- Create: `client/src/components/templates/TemplateGallery.tsx`
- Create: `client/src/components/templates/SuggestionPicker.tsx`

- [ ] **Step 1: Create TemplateCard**

`client/src/components/templates/TemplateCard.tsx`:
```tsx
import { cn } from '../../lib/cn';
import type { Template } from '../../types';

interface TemplateCardProps {
  template: Template;
  onClick: (t: Template) => void;
  layout?: 'grid' | 'list';
  className?: string;
}

export function TemplateCard({ template, onClick, layout = 'grid', className }: TemplateCardProps) {
  if (layout === 'list') {
    return (
      <div
        className={cn(
          'flex gap-3 p-2.5 rounded-xl cursor-pointer transition-all duration-200',
          'border border-transparent hover:bg-bg-hover hover:border-border',
          className,
        )}
        onClick={() => onClick(template)}
      >
        <img
          src={template.thumbnail || ''}
          alt={template.name}
          className="w-12 h-12 rounded-lg object-cover shrink-0 bg-bg-tertiary"
          loading="lazy"
        />
        <div className="min-w-0">
          <div className="text-sm font-semibold mb-0.5 truncate">{template.name}</div>
          <div className="text-xs text-text-muted line-clamp-2 leading-snug">
            {template.prompt.slice(0, 80)}...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-bg-card border border-border rounded-2xl overflow-hidden cursor-pointer',
        'transition-all duration-200 relative group',
        'hover:border-accent hover:-translate-y-0.5 hover:shadow-[0_12px_32px_rgba(108,92,231,0.15)]',
        className,
      )}
      onClick={() => onClick(template)}
    >
      <span className="absolute top-2.5 right-2.5 z-10 bg-black/70 backdrop-blur-sm text-white text-[10px] px-2.5 py-1 rounded-lg font-semibold">
        {template.ratio}
      </span>
      <div className="overflow-hidden">
        <img
          src={template.thumbnail || ''}
          alt={template.name}
          className="w-full aspect-[3/4] object-cover bg-bg-tertiary transition-transform duration-400 group-hover:scale-[1.03]"
          loading="lazy"
        />
      </div>
      <div className="p-3">
        <div className="text-sm font-semibold truncate">{template.name}</div>
        <div className="text-[11px] text-text-muted mt-0.5">{template.category}</div>
      </div>
      <div className="absolute inset-0 bg-accent/85 opacity-0 group-hover:opacity-100 transition-opacity duration-250 flex items-center justify-center rounded-2xl pointer-events-none max-md:hidden">
        <span className="text-white text-sm font-bold">Use Template</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create TemplateGallery**

`client/src/components/templates/TemplateGallery.tsx`:
```tsx
import { useState } from 'react';
import { Chip } from '../ui/Chip';
import { TemplateCard } from './TemplateCard';
import { CATEGORIES, type Category } from '../../lib/constants';
import type { Template } from '../../types';

interface TemplateGalleryProps {
  templates: Template[];
  onSelect: (t: Template) => void;
}

export function TemplateGallery({ templates, onSelect }: TemplateGalleryProps) {
  const [category, setCategory] = useState<Category>('all');

  const filtered = category === 'all'
    ? templates
    : templates.filter((t) => t.category === category);

  return (
    <>
      <div className="flex gap-2 px-5 md:px-8 pt-6 pb-2 overflow-x-auto justify-center flex-wrap max-md:justify-start max-md:flex-nowrap scrollbar-hide">
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            selected={category === cat}
            onClick={() => setCategory(cat)}
          >
            {cat === 'all' ? 'All Styles' : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </Chip>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6 gap-3 md:gap-4 px-5 md:px-8 pb-24 max-w-[1400px] mx-auto">
        {filtered.map((t) => (
          <TemplateCard key={t.id} template={t} onClick={onSelect} />
        ))}
      </div>
    </>
  );
}
```

- [ ] **Step 3: Create SuggestionPicker**

`client/src/components/templates/SuggestionPicker.tsx`:
```tsx
import { useState, useEffect, useMemo } from 'react';
import { cn } from '../../lib/cn';

interface SuggestionPickerProps {
  suggestions: string[];
  onSelectionChange: (selected: Set<string>) => void;
  count?: number;
}

const ICONS = ['\u270E', '\uD83C\uDFA8', '\u2728', '\uD83D\uDCA1', '\u2B50', '\uD83D\uDDBC\uFE0F'];

export function SuggestionPicker({ suggestions, onSelectionChange, count = 4 }: SuggestionPickerProps) {
  const pool = useMemo(
    () => [...suggestions].sort(() => Math.random() - 0.5).slice(0, count),
    [suggestions, count],
  );

  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSelected(new Set());
  }, [suggestions]);

  const toggle = (s: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(s) ? next.delete(s) : next.add(s);
      onSelectionChange(next);
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-2.5">
      {pool.map((s, i) => (
        <button
          key={s}
          type="button"
          onClick={() => toggle(s)}
          className={cn(
            'flex items-center gap-3.5 px-4 py-3.5 rounded-xl text-left transition-all duration-200 cursor-pointer',
            'border',
            selected.has(s)
              ? 'border-accent bg-accent-soft shadow-[0_0_0_1px_var(--color-accent)]'
              : 'border-border bg-bg-secondary hover:border-accent hover:bg-bg-hover',
          )}
        >
          <span className="text-xl shrink-0">{ICONS[i % ICONS.length]}</span>
          <span className={cn('text-sm flex-1', selected.has(s) ? 'text-text-primary' : 'text-text-secondary')}>
            {s}
          </span>
          <span
            className={cn(
              'w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs shrink-0 transition-all',
              selected.has(s)
                ? 'bg-accent border-accent text-white'
                : 'border-border',
            )}
          >
            {selected.has(s) && '\u2713'}
          </span>
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/components/templates/
git commit -m "feat: TemplateCard, TemplateGallery, SuggestionPicker components"
```

---

## Task 10: Client Modals

**Files:**
- Create: `client/src/components/modals/UploadModal.tsx`
- Create: `client/src/components/modals/SaveTemplateModal.tsx`
- Create: `client/src/components/modals/SuccessModal.tsx`

- [ ] **Step 1: Create UploadModal**

`client/src/components/modals/UploadModal.tsx`:
```tsx
import { Modal } from '../ui/Modal';
import { DropZone } from '../ui/DropZone';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFiles: (files: File[]) => void;
}

export function UploadModal({ isOpen, onClose, onFiles }: UploadModalProps) {
  const handleFiles = (files: File[]) => {
    onFiles(files);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Reference Image">
      <div className="p-6">
        <DropZone onFiles={handleFiles} />
      </div>
    </Modal>
  );
}
```

- [ ] **Step 2: Create SaveTemplateModal**

`client/src/components/modals/SaveTemplateModal.tsx`:
```tsx
import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, prompt: string) => void;
  defaultPrompt: string;
}

export function SaveTemplateModal({ isOpen, onClose, onSave, defaultPrompt }: SaveTemplateModalProps) {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState(defaultPrompt);

  const handleSave = () => {
    if (!name.trim()) return;
    onSave(name.trim(), prompt);
    setName('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save as Template">
      <div className="p-6 flex flex-col gap-4">
        <div>
          <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">
            Template Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. My Cool Style"
            className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-lg text-text-primary text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent-glow transition-all"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-text-muted uppercase tracking-wide mb-1.5">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={3}
            className="w-full px-3.5 py-2.5 bg-bg-tertiary border border-border rounded-lg text-text-primary text-sm font-mono outline-none focus:border-accent focus:ring-2 focus:ring-accent-glow transition-all resize-y"
          />
        </div>
      </div>
      <div className="flex gap-2.5 justify-end px-6 py-4 border-t border-border">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant="accent" onClick={handleSave} disabled={!name.trim()}>Save</Button>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 3: Create SuccessModal**

`client/src/components/modals/SuccessModal.tsx`:
```tsx
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'saved' | 'downloaded';
  onGenerateAnother: () => void;
  onGoToWorkspace: () => void;
}

export function SuccessModal({ isOpen, onClose, type, onGenerateAnother, onGoToWorkspace }: SuccessModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="text-center px-6 py-10">
        <div className="w-[72px] h-[72px] rounded-full bg-success-soft border-2 border-success/30 flex items-center justify-center text-3xl mx-auto mb-5 animate-[confettiPop_0.5s_ease]">
          {type === 'downloaded' ? '\u2B07' : '\u2713'}
        </div>
        <h3 className="text-xl font-bold mb-2">
          {type === 'downloaded' ? 'Image Downloaded!' : 'Image Saved!'}
        </h3>
        <p className="text-text-secondary text-sm mb-7 leading-relaxed">
          {type === 'downloaded'
            ? 'Your image has been downloaded successfully. What would you like to do next?'
            : 'Your image has been saved to your collection. What would you like to do next?'}
        </p>
        <div className="flex flex-col gap-2.5">
          <Button
            variant="accent"
            className="w-full justify-center py-3.5"
            onClick={() => { onClose(); onGenerateAnother(); }}
          >
            &#10024; Generate Another Image
          </Button>
          <div className="flex items-center gap-3 text-text-muted text-xs">
            <div className="flex-1 h-px bg-border" />
            or
            <div className="flex-1 h-px bg-border" />
          </div>
          <Button
            variant="ghost"
            className="w-full justify-center py-3.5"
            onClick={() => { onClose(); onGoToWorkspace(); }}
          >
            &#128196; Go to Workspace & History
          </Button>
        </div>
      </div>
    </Modal>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/components/modals/
git commit -m "feat: UploadModal, SaveTemplateModal, SuccessModal"
```

---

## Task 11: Client Workspace Components

**Files:**
- Create: `client/src/components/workspace/PromptEditor.tsx`
- Create: `client/src/components/workspace/Sidebar.tsx`
- Create: `client/src/components/workspace/ResultCard.tsx`

- [ ] **Step 1: Create PromptEditor**

`client/src/components/workspace/PromptEditor.tsx`:
```tsx
import { Button } from '../ui/Button';

interface PromptEditorProps {
  value: string;
  onChange: (v: string) => void;
  onGenerate: () => void;
  onAttach: () => void;
  loading?: boolean;
}

export function PromptEditor({ value, onChange, onGenerate, onAttach, loading }: PromptEditorProps) {
  return (
    <div className="bg-bg-secondary border border-border rounded-2xl overflow-hidden">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe the image you want to create..."
        className="w-full min-h-[110px] px-5 py-4 bg-transparent text-text-primary text-[15px] leading-relaxed resize-y outline-none placeholder:text-text-muted"
      />
      <div className="flex items-center justify-between px-4 py-3 border-t border-border gap-2">
        <button
          type="button"
          onClick={onAttach}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-bg-tertiary border border-border rounded-lg text-text-secondary text-xs cursor-pointer hover:border-accent hover:text-text-primary transition-all"
        >
          &#128206; Attach Image
        </button>
        <Button variant="accent" size="sm" onClick={onGenerate} loading={loading}>
          &#10024; Generate
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create Sidebar**

`client/src/components/workspace/Sidebar.tsx`:
```tsx
import { useState } from 'react';
import { TemplateCard } from '../templates/TemplateCard';
import { cn } from '../../lib/cn';
import type { Template, HistoryItem } from '../../types';

interface SidebarProps {
  templates: Template[];
  history: HistoryItem[];
  onSelectTemplate: (t: Template) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ templates, history, onSelectTemplate, isOpen, onClose }: SidebarProps) {
  const [tab, setTab] = useState<'templates' | 'history'>('templates');

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={onClose} />
      )}

      <aside
        className={cn(
          'w-80 bg-bg-secondary border-r border-border flex flex-col shrink-0 overflow-hidden',
          'max-md:fixed max-md:left-0 max-md:top-0 max-md:bottom-0 max-md:z-50',
          'max-md:w-[85vw] max-md:max-w-[360px]',
          'max-md:transition-transform max-md:duration-300',
          isOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-full',
        )}
      >
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-border">
          <div className="w-8 h-8 bg-gradient-to-br from-accent to-purple-500 rounded-lg flex items-center justify-center text-white text-xs font-extrabold">
            EP
          </div>
          <span className="text-base font-bold">ES Picture</span>
        </div>

        <div className="flex px-3 pt-2.5 gap-1">
          {(['templates', 'history'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex-1 py-2 text-sm font-semibold rounded-t-lg transition-colors cursor-pointer',
                tab === t ? 'text-text-primary bg-bg-tertiary' : 'text-text-muted',
              )}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 scrollbar-thin">
          {tab === 'templates' && templates.map((t) => (
            <TemplateCard
              key={t.id}
              template={t}
              layout="list"
              onClick={(tpl) => { onSelectTemplate(tpl); onClose(); }}
            />
          ))}

          {tab === 'history' && history.map((h) => (
            <div key={h.id} className="p-3 rounded-xl hover:bg-bg-hover cursor-pointer border border-transparent hover:border-border transition-all mb-1">
              <div className="flex justify-between mb-1">
                <span className="text-[11px] text-text-muted">
                  {new Date(h.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-text-secondary line-clamp-2 leading-snug">{h.prompt}</p>
            </div>
          ))}

          {tab === 'history' && history.length === 0 && (
            <p className="text-center text-text-muted text-sm py-8">No history yet</p>
          )}
        </div>
      </aside>
    </>
  );
}
```

- [ ] **Step 3: Create ResultCard**

`client/src/components/workspace/ResultCard.tsx`:
```tsx
import { ProgressiveImage } from '../images/ProgressiveImage';
import { Button } from '../ui/Button';

interface ResultCardProps {
  imageUrl: string;
  onDownload: () => void;
  onSave: () => void;
}

export function ResultCard({ imageUrl, onDownload, onSave }: ResultCardProps) {
  return (
    <div className="bg-bg-secondary border border-border rounded-2xl overflow-hidden transition-all hover:border-accent hover:shadow-lg">
      <ProgressiveImage
        src={imageUrl}
        alt="Generated"
        className="w-full aspect-[3/4] object-cover"
      />
      <div className="p-2.5 flex gap-1.5">
        <Button variant="ghost" size="sm" className="flex-1" onClick={onDownload}>
          &#11015; Download
        </Button>
        <Button variant="success" size="sm" className="flex-1" onClick={onSave}>
          &#10003; Save
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add client/src/components/workspace/
git commit -m "feat: PromptEditor, Sidebar, ResultCard workspace components"
```

---

## Task 12: Client Pages - OnboardingWizard

**Files:**
- Create: `client/src/pages/OnboardingWizard.tsx`

- [ ] **Step 1: Create OnboardingWizard page**

`client/src/pages/OnboardingWizard.tsx`:
```tsx
import { useState, useCallback } from 'react';
import { StepIndicator } from '../components/ui/StepIndicator';
import { IconButton } from '../components/ui/IconButton';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { DropZone } from '../components/ui/DropZone';
import { TemplateGallery } from '../components/templates/TemplateGallery';
import { SuggestionPicker } from '../components/templates/SuggestionPicker';
import { cn } from '../lib/cn';
import { api } from '../lib/api';
import type { Template, GenerateResult } from '../types';

type Step = 'gallery' | 'upload' | 'suggest' | 'result';

interface OnboardingWizardProps {
  templates: Template[];
  onComplete: (result: GenerateResult) => void;
  onGoToWorkspace: () => void;
}

export function OnboardingWizard({ templates, onComplete, onGoToWorkspace }: OnboardingWizardProps) {
  const [step, setStep] = useState<Step>('gallery');
  const [selected, setSelected] = useState<Template | null>(null);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [blurLevel, setBlurLevel] = useState(24);

  const stepIndex = { gallery: 0, upload: 1, suggest: 2, result: 3 }[step];

  const selectTemplate = useCallback((t: Template) => {
    setSelected(t);
    setPrompt(t.prompt);
    setStep('upload');
  }, []);

  const handleUpload = useCallback((files: File[]) => {
    if (files[0]) {
      setUploadedFile(files[0]);
      setPreviewUrl(URL.createObjectURL(files[0]));
    }
  }, []);

  const handleSuggestions = useCallback((suggestions: Set<string>) => {
    if (!selected) return;
    let p = selected.prompt;
    if (suggestions.size > 0) {
      p += '\n\nAdditional customizations:\n' + [...suggestions].map((s) => `- ${s}`).join('\n');
    }
    setPrompt(p);
  }, [selected]);

  const generate = useCallback(async () => {
    setStep('result');
    setGenerating(true);
    setProgress(0);
    setBlurLevel(24);

    const stages = [
      { pct: 12, label: 'Sending to AI...', blur: 24, delay: 300 },
      { pct: 30, label: 'Processing image...', blur: 18, delay: 1000 },
      { pct: 55, label: 'Rendering details...', blur: 12, delay: 1800 },
    ];

    for (const s of stages) {
      await new Promise((r) => setTimeout(r, s.delay - (stages.indexOf(s) > 0 ? stages[stages.indexOf(s) - 1].delay : 0)));
      setProgress(s.pct);
      setProgressLabel(s.label);
      setBlurLevel(s.blur);
    }

    try {
      let referenceImage: string | undefined;
      if (uploadedFile) {
        const reader = new FileReader();
        referenceImage = await new Promise<string>((resolve) => {
          reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
          };
          reader.readAsDataURL(uploadedFile);
        });
      }

      const res = await api.post<GenerateResult>('/api/generate', {
        prompt,
        referenceImage,
        templateId: selected?.id,
      });

      setProgress(100);
      setProgressLabel('Done!');
      setBlurLevel(0);
      setResult(res);
      setGenerating(false);
    } catch (err) {
      setProgressLabel(`Error: ${err instanceof Error ? err.message : 'Generation failed'}`);
      setGenerating(false);
    }
  }, [prompt, uploadedFile, selected]);

  return (
    <div className="min-h-dvh flex flex-col">
      {/* ─── STEP: GALLERY ─── */}
      {step === 'gallery' && (
        <div className="flex-1 flex flex-col">
          <div className="text-center pt-8 px-5 md:pt-12">
            <div className="inline-flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 bg-gradient-to-br from-accent to-purple-500 rounded-xl flex items-center justify-center text-white text-sm font-extrabold shadow-[0_4px_16px_var(--color-accent-glow)]">
                EP
              </div>
              <span className="text-2xl font-extrabold tracking-tight">ES Picture</span>
            </div>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-accent via-purple-500 to-pink-500 bg-clip-text text-transparent">
              Choose Your Style
            </h1>
            <p className="text-text-secondary text-sm md:text-base max-w-md mx-auto leading-relaxed">
              Pick a template to transform your photo into something stunning.
            </p>
          </div>
          <TemplateGallery templates={templates} onSelect={selectTemplate} />
        </div>
      )}

      {/* ─── STEP: UPLOAD ─── */}
      {step === 'upload' && (
        <div className="flex-1 flex items-center justify-center p-5 relative">
          <IconButton className="absolute top-4 left-4" onClick={() => setStep('gallery')}>&larr;</IconButton>
          <div className="w-full max-w-[480px] text-center">
            <StepIndicator steps={4} current={stepIndex} className="justify-center mb-8" />

            {selected && (
              <div className="flex items-center gap-3 bg-gradient-to-r from-accent/10 to-purple-500/5 border border-border rounded-xl p-3 mb-7 text-left backdrop-blur-sm">
                <img src={selected.thumbnail || ''} alt="" className="w-13 h-13 rounded-lg object-cover border border-border" />
                <div>
                  <div className="text-sm font-semibold">{selected.name}</div>
                  <div className="text-xs text-text-muted">{selected.ratio}</div>
                </div>
                <span className="ml-auto text-xs text-accent font-semibold cursor-pointer px-3 py-1.5 rounded-md hover:bg-accent-soft transition-colors" onClick={() => setStep('gallery')}>Change</span>
              </div>
            )}

            <h2 className="text-xl font-bold mb-2 tracking-tight">Upload Your Photo</h2>
            <p className="text-text-secondary text-sm mb-7">This will be the base image for your transformation</p>

            {!previewUrl && <DropZone onFiles={handleUpload} />}

            {previewUrl && (
              <div className="flex flex-col items-center gap-5 animate-in zoom-in-95 duration-300">
                <img src={previewUrl} alt="Preview" className="max-w-[220px] max-h-[280px] rounded-2xl border-2 border-border object-contain shadow-lg" />
                <div className="flex gap-3">
                  <Button variant="ghost" onClick={() => { setUploadedFile(null); setPreviewUrl(null); }}>Change Photo</Button>
                  <Button variant="accent" onClick={() => setStep('suggest')}>Continue &rarr;</Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── STEP: SUGGEST ─── */}
      {step === 'suggest' && (
        <div className="flex-1 flex items-start justify-center p-5 pt-12 relative">
          <IconButton className="absolute top-4 left-4" onClick={() => setStep('upload')}>&larr;</IconButton>
          <div className="w-full max-w-[560px]">
            <StepIndicator steps={4} current={stepIndex} className="justify-center mb-8" />
            <h2 className="text-xl font-bold mb-1 text-center tracking-tight">Customize Your Image</h2>
            <p className="text-text-secondary text-sm mb-7 text-center">Select extras to enhance your result, or edit the prompt directly</p>

            {selected && (
              <SuggestionPicker suggestions={selected.suggestions} onSelectionChange={handleSuggestions} />
            )}

            <div className="bg-bg-secondary border border-border rounded-xl p-4 mt-6 mb-6">
              <label className="block text-[11px] font-semibold text-text-muted uppercase tracking-widest mb-2.5">Final Prompt</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full min-h-[110px] bg-transparent text-text-primary text-sm font-mono leading-relaxed resize-y outline-none"
              />
            </div>

            <div className="flex gap-3 justify-center">
              <Button variant="ghost" onClick={() => setStep('upload')}>Back</Button>
              <Button variant="accent" size="lg" onClick={generate}>&#10024; Generate Image</Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── STEP: RESULT ─── */}
      {step === 'result' && (
        <div className="flex-1 flex items-start justify-center p-5 pt-12 relative">
          <IconButton className="absolute top-4 left-4" onClick={() => setStep('suggest')}>&larr;</IconButton>
          <div className="w-full max-w-[440px] text-center">
            <StepIndicator steps={4} current={stepIndex} className="justify-center mb-8" />
            <h2 className="text-xl font-bold mb-6 tracking-tight">{progressLabel || 'Generating...'}</h2>

            <div className="w-full aspect-[9/16] bg-bg-secondary border border-border rounded-3xl overflow-hidden relative mb-6 shadow-2xl">
              {(selected?.thumbnail || result?.imageUrl) && (
                <img
                  src={result?.variants?.original || result?.imageUrl || selected?.thumbnail || ''}
                  alt="Result"
                  className="w-full h-full object-cover transition-[filter,transform] duration-600 ease-out"
                  style={{ filter: `blur(${blurLevel}px)`, transform: blurLevel > 0 ? 'scale(1.05)' : 'scale(1)' }}
                />
              )}

              {generating && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent/5 to-transparent bg-[length:200%_100%] animate-[shimmer-bg_1.5s_infinite]" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2.5 bg-black/75 backdrop-blur-2xl px-4 py-3 rounded-full text-xs font-medium text-white/85">
                    <Spinner size="sm" />
                    <div className="flex-1 h-[3px] bg-white/12 rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full transition-[width] duration-400" style={{ width: `${progress}%` }} />
                    </div>
                    <span>{progress}%</span>
                  </div>
                </>
              )}
            </div>

            {!generating && result && (
              <div className="flex gap-2.5 justify-center flex-wrap animate-in fade-in duration-300">
                <Button variant="ghost" onClick={() => { setResult(null); generate(); }}>&#8635; Regenerate</Button>
                <Button variant="ghost" onClick={() => onComplete(result)}>&#11015; Download</Button>
                <Button variant="success" onClick={() => onComplete(result)}>&#10003; Save Image</Button>
              </div>
            )}

            {!generating && !result && progressLabel.startsWith('Error') && (
              <div className="flex flex-col items-center gap-3">
                <p className="text-danger text-sm">{progressLabel}</p>
                <Button variant="ghost" onClick={generate}>Retry</Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add client/src/pages/OnboardingWizard.tsx
git commit -m "feat: OnboardingWizard page with 4-step flow"
```

---

## Task 13: Client Pages - Workspace and EnvError

**Files:**
- Create: `client/src/pages/Workspace.tsx`
- Create: `client/src/pages/EnvError.tsx`

- [ ] **Step 1: Create Workspace page**

`client/src/pages/Workspace.tsx`:
```tsx
import { useState, useEffect, useCallback } from 'react';
import { Sidebar } from '../components/workspace/Sidebar';
import { PromptEditor } from '../components/workspace/PromptEditor';
import { ResultCard } from '../components/workspace/ResultCard';
import { ImageGrid } from '../components/images/ImageGrid';
import { Button } from '../components/ui/Button';
import { api } from '../lib/api';
import { useMediaQuery } from '../hooks/useMediaQuery';
import type { Template, HistoryItem, GenerateResult } from '../types';

interface WorkspaceProps {
  templates: Template[];
  onNewFromTemplate: () => void;
}

export function Workspace({ templates, onNewFromTemplate }: WorkspaceProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [generating, setGenerating] = useState(false);
  const isMobile = useMediaQuery('(max-width: 768px)');

  useEffect(() => {
    api.get<HistoryItem[]>('/api/history').then(setHistory).catch(console.error);
  }, []);

  const handleSelectTemplate = useCallback((t: Template) => {
    setPrompt(t.prompt);
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return;
    setGenerating(true);
    try {
      const res = await api.post<GenerateResult>('/api/generate', { prompt });
      setHistory((prev) => [res, ...prev]);
    } catch (err) {
      console.error(err);
    } finally {
      setGenerating(false);
    }
  }, [prompt]);

  return (
    <div className="flex h-dvh">
      <Sidebar
        templates={templates}
        history={history}
        onSelectTemplate={handleSelectTemplate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border gap-3">
          {isMobile && (
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-9 h-9 rounded-lg border border-border flex items-center justify-center text-text-primary cursor-pointer"
            >
              &#9776;
            </button>
          )}
          <h2 className="text-base font-semibold">Create Image</h2>
          <Button variant="accent" size="sm" onClick={onNewFromTemplate}>
            + New from Template
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 md:p-7 flex flex-col gap-5">
          <PromptEditor
            value={prompt}
            onChange={setPrompt}
            onGenerate={handleGenerate}
            onAttach={() => {}}
            loading={generating}
          />

          <div>
            <h3 className="text-xs font-semibold text-text-muted uppercase tracking-widest mb-3.5">
              Recent Results
            </h3>
            {history.length > 0 ? (
              <ImageGrid>
                {history.map((h) => (
                  <ResultCard
                    key={h.id}
                    imageUrl={h.imageUrl}
                    onDownload={() => {}}
                    onSave={() => {}}
                  />
                ))}
              </ImageGrid>
            ) : (
              <div className="text-center py-16">
                <div className="text-5xl mb-4 opacity-30">&#127912;</div>
                <p className="text-text-muted text-sm">No images yet. Generate your first one above.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Create EnvError page**

`client/src/pages/EnvError.tsx`:
```tsx
import type { HealthStatus } from '../types';

interface EnvErrorProps {
  health: HealthStatus;
}

export function EnvError({ health }: EnvErrorProps) {
  return (
    <div className="min-h-dvh flex items-center justify-center p-5">
      <div className="max-w-lg w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-danger/10 border-2 border-danger/30 rounded-full flex items-center justify-center text-3xl mx-auto mb-4">
            &#9888;
          </div>
          <h1 className="text-2xl font-bold mb-2">Configuration Required</h1>
          <p className="text-text-secondary text-sm leading-relaxed">
            The server is running but missing required environment variables.
            Copy <code className="bg-bg-tertiary px-1.5 py-0.5 rounded text-accent text-xs">.env.example</code> to <code className="bg-bg-tertiary px-1.5 py-0.5 rounded text-accent text-xs">.env</code> and fill in your values.
          </p>
        </div>

        {health.errors.length > 0 && (
          <div className="bg-danger/5 border border-danger/20 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-semibold text-danger mb-2">Errors</h3>
            <ul className="space-y-1">
              {health.errors.map((e, i) => (
                <li key={i} className="text-xs text-danger/80 flex gap-2">
                  <span className="shrink-0">&bull;</span>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="bg-bg-secondary border border-border rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-border">
            <h3 className="text-sm font-semibold">Environment Variables</h3>
          </div>
          <div className="divide-y divide-border">
            {health.vars.map((v) => (
              <div key={v.name} className="px-4 py-3 flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full shrink-0 ${v.set ? 'bg-success' : v.required ? 'bg-danger' : 'bg-text-muted'}`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <code className="text-sm font-mono text-text-primary">{v.name}</code>
                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${v.required ? 'bg-danger/10 text-danger' : 'bg-bg-tertiary text-text-muted'}`}>
                      {v.required ? 'REQUIRED' : 'OPTIONAL'}
                    </span>
                  </div>
                  <p className="text-[11px] text-text-muted mt-0.5">{v.description}</p>
                  {v.default && <p className="text-[11px] text-text-muted">Default: {v.default}</p>}
                </div>
                <div className="text-xs font-medium shrink-0">
                  {v.set ? <span className="text-success">Set</span> : <span className="text-text-muted">Missing</span>}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 bg-bg-tertiary border border-border rounded-xl p-4">
          <p className="text-xs text-text-muted font-mono leading-relaxed">
            $ cp .env.example .env<br />
            $ # Edit .env with your API keys<br />
            $ npm run dev
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add client/src/pages/
git commit -m "feat: Workspace and EnvError pages"
```

---

## Task 14: Client App Shell - Routing, Health Check, State

**Files:**
- Modify: `client/src/App.tsx`

- [ ] **Step 1: Wire up App.tsx with health check and view routing**

`client/src/App.tsx`:
```tsx
import { useState, useEffect, useCallback } from 'react';
import { OnboardingWizard } from './pages/OnboardingWizard';
import { Workspace } from './pages/Workspace';
import { EnvError } from './pages/EnvError';
import { Toast } from './components/ui/Toast';
import { SuccessModal } from './components/modals/SuccessModal';
import { useToast } from './hooks/useToast';
import { api } from './lib/api';
import type { Template, HealthStatus, GenerateResult } from './types';

type View = 'loading' | 'env-error' | 'onboarding' | 'workspace';

export default function App() {
  const [view, setView] = useState<View>('loading');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [successModal, setSuccessModal] = useState<{ open: boolean; type: 'saved' | 'downloaded' }>({ open: false, type: 'saved' });
  const { toast, show: showToast } = useToast();

  useEffect(() => {
    (async () => {
      try {
        const h = await api.get<HealthStatus>('/api/health');
        setHealth(h);

        if (h.status !== 'ok') {
          setView('env-error');
          return;
        }

        const tpls = await api.get<Template[]>('/api/templates');
        setTemplates(tpls);
        setView('onboarding');
      } catch {
        setView('env-error');
        setHealth({
          status: 'misconfigured',
          errors: ['Cannot reach the server. Is it running on port 3001?'],
          envFile: '',
          vars: [],
        });
      }
    })();
  }, []);

  const handleComplete = useCallback((result: GenerateResult) => {
    setSuccessModal({ open: true, type: 'saved' });
  }, []);

  if (view === 'loading') {
    return (
      <div className="min-h-dvh flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 bg-gradient-to-br from-accent to-purple-500 rounded-xl flex items-center justify-center text-white font-extrabold mx-auto mb-4 animate-pulse">
            EP
          </div>
          <p className="text-text-muted text-sm">Loading...</p>
        </div>
      </div>
    );
  }

  if (view === 'env-error' && health) {
    return <EnvError health={health} />;
  }

  return (
    <>
      {view === 'onboarding' && (
        <OnboardingWizard
          templates={templates}
          onComplete={handleComplete}
          onGoToWorkspace={() => setView('workspace')}
        />
      )}

      {view === 'workspace' && (
        <Workspace
          templates={templates}
          onNewFromTemplate={() => setView('onboarding')}
        />
      )}

      <SuccessModal
        isOpen={successModal.open}
        onClose={() => setSuccessModal((p) => ({ ...p, open: false }))}
        type={successModal.type}
        onGenerateAnother={() => setView('onboarding')}
        onGoToWorkspace={() => setView('workspace')}
      />

      <Toast message={toast.message} type={toast.type} visible={toast.visible} />
    </>
  );
}
```

- [ ] **Step 2: Verify both servers start and the app loads**

Run:
```bash
cd /Users/eslam/workspace/es_picture && npm run dev
```
Expected: Client loads on :5173, shows loading state, calls `/api/health`, displays EnvError page (since no `.env` exists).

- [ ] **Step 3: Commit**

```bash
git add client/src/App.tsx
git commit -m "feat: App shell with health check, view routing, and success modal"
```

---

## Task 15: Smoke Test - Full Flow

**Files:** None (testing only)

- [ ] **Step 1: Create .env with real API key and test full flow**

```bash
cp .env.example server/.env
# Edit server/.env to add your OPENAI_API_KEY
```

- [ ] **Step 2: Start both servers**

```bash
npm run dev
```

Expected: Client loads, health check passes, template gallery appears with 12 templates.

- [ ] **Step 3: Test the onboarding flow**

1. Click a template card
2. Upload a photo
3. Select/deselect suggestion chips
4. Click Generate
5. Watch progressive loading
6. Click Save on result
7. Verify success modal appears with two options
8. Click "Go to Workspace"
9. Verify workspace shows with sidebar templates and history

- [ ] **Step 4: Test env error flow**

```bash
# Remove or rename server/.env
# Restart server
# Refresh browser
```

Expected: EnvError page shows with list of missing vars, REQUIRED/OPTIONAL badges, and copy command.

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: smoke test and verify full onboarding + workspace flow"
```
