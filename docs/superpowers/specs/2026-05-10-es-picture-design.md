# ES Picture - AI Image Generator

## Overview

A mobile-first image generation app that lets users select a template, upload a photo, customize with suggestions, generate via OpenAI/Gemini Vertex AI, and save results. Built with Node/Express + React/Vite/TypeScript.

## User Flow

### Onboarding (first-time / "New from Template")

1. **Template Gallery** - Grid of 12+ templates with thumbnail images. Category filter chips (All, Portrait, Editorial, Artistic, Fun, Analysis). User taps a template.
2. **Upload Image** - Drag-and-drop upload modal (reusable component). Shows selected template banner with "Change" option. Image preview after upload with Continue/Change actions.
3. **Customization Suggestions** - Per-template suggestion pool (pre-generated, 4 shown randomly from pool of 5-8). Toggleable chips that append to prompt. Editable final prompt preview.
4. **Generate** - Calls configured AI provider. Progressive loading: 1px blur placeholder -> staged blur reduction -> sharp final. Progress bar with stage labels.
5. **Result** - Full image with action bar: Download, Regenerate, Save. Before/after slider comparison (original vs generated). Pinch-to-zoom on mobile.
6. **Success Modal** - After save/download, modal with two options: "Generate Another Image" or "Go to Workspace & History".

### Main Workspace (returning users)

- Left sidebar (desktop) / slide-out drawer (mobile): Templates tab + History tab
- Center: prompt editor with image attachment
- Below: result grid with save/download actions
- "New from Template" button to re-enter onboarding wizard

## Architecture

```
es_picture/
  .env.example                     # Documented env template (committed)
  client/                          # React + Vite + TypeScript
    src/
      components/
        ui/                        # Reusable primitives (design-system level)
          Button.tsx               # Variant-driven: accent, ghost, success, icon
          Modal.tsx                # Reusable modal shell: overlay + panel + close
          Toast.tsx                # Toast notification with auto-dismiss
          DropZone.tsx             # Reusable drag-and-drop file zone
          Chip.tsx                 # Toggleable chip / pill (filter & suggestion)
          StepIndicator.tsx        # Dot progress indicator
          Spinner.tsx              # Loading spinner
          IconButton.tsx           # Circular icon button
        images/                    # Image-specific components
          ProgressiveImage.tsx     # Blur-up progressive loading (from cod_store)
          BeforeAfterSlider.tsx    # Drag-to-compare slider
          ImageGrid.tsx            # Responsive grid of image cards
        templates/                 # Template-related components
          TemplateCard.tsx         # Single template card (gallery + sidebar)
          TemplateGallery.tsx      # Grid of TemplateCards with category filter
          SuggestionPicker.tsx     # Random suggestion chips per template
        workspace/                 # Workspace-specific components
          PromptEditor.tsx         # Textarea + toolbar + attach
          Sidebar.tsx              # Templates + History tabs
          ResultCard.tsx           # Generated image with action bar
        modals/                    # Composed modals (use ui/Modal internally)
          UploadModal.tsx          # Wraps DropZone in Modal
          SaveTemplateModal.tsx    # Template name + prompt form
          SuccessModal.tsx         # Post-save/download next-step
      pages/
        OnboardingWizard.tsx       # Steps 1-4 wizard flow
        Workspace.tsx              # Main workspace for returning users
        EnvError.tsx               # Shown when server reports missing env vars
      hooks/
        useProgressiveImage.ts     # Progressive loading hook
        useFileUpload.ts           # Drag-and-drop + file input hook
        useMediaQuery.ts           # Responsive breakpoint hook
        useToast.ts                # Toast state management hook
      lib/
        imageVariants.ts           # URL derivation for variant tiers (from cod_store)
        api.ts                     # API client (fetch wrapper with error handling)
        cn.ts                      # Tailwind className merge utility (clsx + twMerge)
        constants.ts               # App-wide constants (breakpoints, tier labels, etc.)
      types/
        index.ts                   # Shared types (Template, HistoryItem, GenerateResult)
  server/                          # Node + Express + TypeScript
    src/
      index.ts                     # Express app entry
      config.ts                    # Env validation + typed config object
      routes/
        generate.ts                # POST /api/generate
        templates.ts               # GET/POST /api/templates
        history.ts                 # GET /api/history
        upload.ts                  # POST /api/upload
        health.ts                  # GET /api/health (returns env status)
      services/
        provider.factory.ts        # Config-based provider selection
        openai.service.ts          # OpenAI image generation
        gemini.service.ts          # Gemini Vertex AI provider
        image-variant.service.ts   # Progressive image variant generation (sharp)
        storage.service.ts         # Local disk storage for images
      data/
        templates.json             # Initial 12 templates with prompts & suggestions
      middleware/
        error.ts                   # Error handling middleware
        env-guard.ts               # Middleware: checks config validity, returns diagnostics
```

## Component Design Principles

### UI primitives (`components/ui/`)
Every primitive is a single-purpose, props-driven component. No business logic. Accepts `className` for composition via `cn()` utility. Uses `forwardRef` where DOM access is needed.

**Button** - variant-driven: `accent | ghost | success | danger`, size: `sm | md | lg`, supports `loading` state (shows Spinner), `asChild` for link rendering.

**Modal** - headless shell: `isOpen`, `onClose`, renders overlay + panel + close button. Children slot for body. Optional `title` prop renders header. Used by UploadModal, SaveTemplateModal, SuccessModal.

**DropZone** - reusable drag-and-drop: `onFiles(files: File[])`, `accept` (mime filter), `maxSize` (bytes), `multiple`. Renders dashed border zone with icon/text slots. Handles dragover/dragleave/drop events + hidden file input. Used standalone or inside UploadModal.

**Chip** - toggleable pill: `selected`, `onToggle`, `icon` slot. Used for category filters (non-toggleable, just `onClick`) and suggestion chips (toggleable).

**Toast** - managed via `useToast` hook returning `{ show(msg, type) }`. Auto-dismiss after 2.5s. Types: `success | error | info`.

### Composed components
Built from UI primitives. Contain domain logic but remain reusable within the app.

- `UploadModal` = `Modal` + `DropZone` (reusable anywhere file upload is needed: onboarding, thumbnail generation, workspace attach)
- `SuccessModal` = `Modal` + icon + two `Button`s
- `TemplateCard` = card shell + `ProgressiveImage` + label (used in gallery grid AND sidebar list with different layouts via props)

### Hooks
- `useFileUpload(opts)` - manages drag state, file validation, preview URL generation. Returns `{ files, isDragging, openPicker, clear }`. Used by `DropZone` internally and can be used standalone.
- `useProgressiveImage(src)` - returns `{ displaySrc, isSharp, loadedTier }`. Derives variant URLs, prefetches in parallel, upgrades monotonically.
- `useMediaQuery(query)` - returns boolean. Used for responsive layout decisions in JS.
- `useToast()` - returns `{ show, dismiss }`. Single toast at a time.

### Utility functions (`lib/`)
- `cn(...classes)` - Tailwind class merge (clsx + tailwind-merge). Used everywhere.
- `api.ts` - thin fetch wrapper: `api.get<T>(url)`, `api.post<T>(url, body)`. Handles JSON parsing, error extraction, base URL from env.
- `imageVariants.ts` - `deriveVariantUrls(src)` returns `{ '1px', '10kb', '100kb', '720p', original }` or null if not a managed image.
- `constants.ts` - breakpoints, tier labels, max file size, accepted mime types. Single source of truth referenced by components and hooks.

## Environment Variable Validation

### `.env.example` (committed to repo)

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

### Server-side validation (`config.ts`)

On startup, the server:
1. Loads `.env` via `dotenv`
2. Validates all required vars exist and are non-empty
3. Validates conditional requirements (e.g., `OPENAI_API_KEY` required when `AI_PROVIDER=openai`)
4. **Does NOT crash** -- boots the Express server regardless
5. Sets an internal `configStatus` object with `{ valid: boolean, errors: string[] }`

```typescript
interface EnvVar {
  name: string;
  required: boolean | ((env: Record<string, string>) => boolean);
  description: string;
}

const ENV_SCHEMA: EnvVar[] = [
  { name: 'AI_PROVIDER', required: true, description: 'AI provider: "openai" or "gemini"' },
  { name: 'OPENAI_API_KEY', required: (env) => env.AI_PROVIDER === 'openai', description: 'OpenAI API key' },
  { name: 'GEMINI_API_KEY', required: (env) => env.AI_PROVIDER === 'gemini', description: 'Google Gemini API key' },
  { name: 'GEMINI_PROJECT_ID', required: (env) => env.AI_PROVIDER === 'gemini', description: 'Google Cloud project ID' },
];
```

### `GET /api/health` endpoint

Returns config status so the frontend can display diagnostics:

```json
{
  "status": "misconfigured",
  "errors": [
    "AI_PROVIDER is required. Set it to \"openai\" or \"gemini\" in your .env file.",
    "OPENAI_API_KEY is required when AI_PROVIDER=openai."
  ],
  "envFile": ".env.example is available in the project root. Copy it to .env and fill in your values.",
  "vars": [
    { "name": "AI_PROVIDER", "required": true, "set": false },
    { "name": "OPENAI_API_KEY", "required": true, "set": false },
    { "name": "PORT", "required": false, "set": false, "default": "3001" }
  ]
}
```

### `env-guard.ts` middleware

Applied to all `/api/*` routes except `/api/health`. If config is invalid, returns:
```json
{
  "error": "Server is misconfigured. Check /api/health for details.",
  "healthUrl": "/api/health"
}
```
Status code: `503 Service Unavailable`.

### Frontend `EnvError.tsx` page

On app mount, the frontend calls `GET /api/health`. If status is `"misconfigured"`:
- Displays a full-page diagnostic screen (still uses the app's dark theme)
- Lists each missing/invalid env var with its description
- Shows the `.env.example` file path and copy instructions
- Marks each var as REQUIRED or OPTIONAL
- Does NOT crash or show a blank page -- the app boots and shows this helpful screen

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, TypeScript |
| Styling | Tailwind CSS (dark theme, purple accent) |
| State | React hooks + context (no external state lib) |
| Backend | Node.js, Express, TypeScript |
| Image Processing | sharp (variant generation, compression) |
| AI Providers | OpenAI API (`gpt-image-1`), Google Gemini Vertex AI |
| Storage | Local disk (`./uploads/`) |
| Data | JSON files (templates.json, history stored on disk) |

## AI Provider Configuration

See `.env.example` in the Environment Variable Validation section above for the full list. Key points:
- `AI_PROVIDER` selects the active provider ("openai" or "gemini")
- Only the selected provider's keys are required
- Optional vars have sensible defaults

Provider factory pattern:

```typescript
interface ImageProvider {
  generate(prompt: string, referenceImage?: Buffer): Promise<Buffer>;
}

function createProvider(config: Config): ImageProvider {
  if (config.AI_PROVIDER === 'gemini') return new GeminiService(config);
  return new OpenAIService(config);
}
```

## Progressive Image Loading

Adapted from the cod_store `ProgressiveImage` pattern. Four variant tiers generated on upload/save:

| Tier | Max Width | Format | Quality | Typical Size | Purpose |
|------|-----------|--------|---------|-------------|---------|
| `1px` | 1px | WebP | Q20 | ~100 bytes | Instant blur placeholder |
| `10kb` | 64px | WebP | Q40 | ~5-12 KB | First visible tier |
| `100kb` | 480px | WebP | Q60 | ~40-120 KB | High-quality preview |
| `720p` | 1280px | WebP | Q82 | ~150-300 KB | Final sharp display image |

Original PNG stored separately for lossless download.

Frontend loading chain: `1px -> 10kb -> 100kb -> 720p` with blur-up CSS transition:
- Lower tiers: `blur-md scale-105` with 500ms ease-out transition
- Monotonic upgrade: never downgrades once a higher tier loads
- 404-tolerant: missing variants skip, higher tiers still load

Backend: fire-and-forget variant generation after upload response.

## Image Compression Strategy

- Generated images arrive as PNG from AI providers
- Convert to WebP Q82 for display (saves ~60-70% size vs PNG)
- Store original PNG for download
- All variant URLs use `Cache-Control: max-age=259200` (3 days)
- Aspect ratio preserved across all tiers (no layout shift)
- EXIF rotation handled by sharp

## 12 Initial Templates

### 1. Magazine Annotations (editorial, 9:16)
Handwritten Arabic annotations around subject. Enhanced with: coffee stain doodles, playlist tracklist, perfume bottle sketches, mood labels in decorative frames, margin bullet points, color callout notes with arrows.

### 2. Vintage Polaroid (portrait, 3:4)
Faded warm tones, film grain, white Polaroid border, handwritten caption.

### 3. 3D Action Figure (fun, 1:1)
Realistic toy in blister packaging with accessories on cardboard backer.

### 4. Vogue Cover (editorial, 3:4)
VOGUE masthead, cover lines, barcode, editorial portrait lighting.

### 5. Studio Ghibli (artistic, 3:2)
Watercolor textures, Miyazaki pastoral palette, wind-in-hair motion.

### 6. Magazine Collage (artistic, 4:5)
Torn paper edges, sepia tones, analog textures, layered composition.

### 7. Color Analysis (analysis, 4:5)
4 seasonal palettes in 2x2 grid, best-match highlight, color swatches.

### 8. Hairstyle Grid (analysis, 4:5)
4 hairstyle options, face shape detection, best-fit label.

### 9. B&W Cinematic (portrait, 3:2)
1950s Hollywood, high contrast, film grain, vignette.

### 10. Aura Farm (editorial, 4:5)
Subject + symbolic animal companion, monochrome, editorial lighting.

### 11. Cultural Editorial (editorial, 3:4)
Traditional garment transformation, ultra-realistic fabric detail.

### 12. Film Grain (portrait, 3:4)
Anti-AI disposable camera aesthetic, light leaks, date stamp.

### Template Thumbnails
Template thumbnails sourced from media.io gallery images. Templates missing thumbnails show a "Generate Thumbnail" button that either uses the template prompt to generate one or opens the upload modal for a base image.

### Suggestion Pools
Each template has 4-6 pre-written suggestions stored in `templates.json`. On selection, 4 are randomly shown as toggleable chips. Selected suggestions append to the prompt as "Additional customizations" block.

## API Endpoints

### `POST /api/generate`
Request:
```json
{
  "prompt": "string",
  "referenceImage": "base64 string (optional)",
  "templateId": "number (optional)"
}
```
Response:
```json
{
  "id": "string",
  "imageUrl": "string",
  "variants": {
    "1px": "string",
    "10kb": "string",
    "100kb": "string",
    "720p": "string",
    "original": "string"
  },
  "prompt": "string",
  "templateId": "number | null",
  "createdAt": "ISO string"
}
```

### `GET /api/templates`
Returns all templates (built-in + user-saved).

### `POST /api/templates`
Save a new template from a generated result.
```json
{
  "name": "string",
  "prompt": "string",
  "thumbnailUrl": "string (optional)",
  "ratio": "string",
  "category": "string",
  "suggestions": ["string"]
}
```

### `GET /api/history`
Returns generation history, newest first. Supports `?limit=` and `?offset=` pagination.

### `POST /api/upload`
Multipart file upload. Returns URL and triggers fire-and-forget variant generation.

### `GET /api/upload/serve/:key`
Serves uploaded images and variants with cache headers.

## UI Design Tokens

Dark theme with purple accent, matching the prototype:

```
Background:      #09090d (primary), #111118 (secondary), #1a1a26 (tertiary)
Cards:           #13131c with 1px #232336 border
Text:            #eae8f2 (primary), #908caa (secondary), #5c587a (muted)
Accent:          #6c5ce7 (purple), gradient to #a855f7
Success:         #00d2a0
Border radius:   8px (sm), 12px (md), 16px (lg), 24px (xl)
Font:            Inter, system-ui fallback
```

## Responsive Breakpoints

| Breakpoint | Layout |
|-----------|--------|
| <768px (mobile) | Single column, slide-out sidebar, swipe gestures, 2-col template grid |
| 768-1024px (tablet) | 3-col template grid, collapsible sidebar |
| 1024-1400px (desktop) | 4-5 col template grid, persistent sidebar, 2-col results |
| >1400px (wide) | 6-col template grid, 3-col results |

## Enhanced UX Features (for build)

1. **Before/After Slider** - Drag divider to compare original photo vs generated result
2. **Pinch-to-Zoom** - Touch gesture zoom on generated images (mobile)
3. **Swipe Navigation** - Swipe between generated images in a set (if multiple variations)
4. **Prompt Pinning** - Prompt stays visible near result for quick iteration
5. **Haptic Feedback** - Subtle vibration on generation completion (mobile, via Vibration API)
6. **Share Link** - One-click copy URL for sharing generated images
7. **Filmstrip Thumbnails** - Horizontal strip for quick navigation between generations
8. **Vary Controls** - "Subtle" vs "Strong" variation slider for regeneration
9. **Credits Display** - Show estimated cost per generation

## Success Modal (Post-Save/Download)

After clicking Save or Download on a result:
- Animated checkmark/download icon with scale-pop animation
- Title: "Image Saved!" or "Image Downloaded!"
- Description with context
- Two options:
  - Primary: "Generate Another Image" -> back to template gallery
  - Secondary: "Go to Workspace & History" -> workspace view
- Divider between options ("or")

## Data Storage

Templates and history stored as JSON files on the server:

```
server/data/
  templates.json     # Built-in + user-saved templates
  history.json       # Generation history (prompt, imageUrl, templateId, timestamp)
```

Images stored in:
```
server/uploads/
  {uuid}.png          # Original from AI provider
  {uuid}.1px.webp     # Variant tiers
  {uuid}.10kb.webp
  {uuid}.100kb.webp
  {uuid}.720p.webp
```

## Error Handling

- AI provider errors: show inline error with retry button, no blocking modal
- Upload errors: inline validation (file type, size limit 20MB)
- Network errors: toast notification with retry action
- Rate limiting: display remaining credits/cooldown

## Out of Scope (v1)

- User authentication / multi-user
- Cloud storage (S3)
- Video generation
- Canvas/inpainting editor
- Community gallery / public sharing
- Batch generation
