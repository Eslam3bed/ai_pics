/**
 * Generate thumbnails for all templates that don't have local thumbnails.
 * Uses the configured AI provider to generate a sample image from each template's prompt.
 *
 * Usage: cd server && npx tsx ../scripts/generate-thumbnails.ts
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

// Load .env manually
const __script_dir = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__script_dir, '../.env');

function loadEnvSync() {
  try {
    const envContent = require('fs').readFileSync(envPath, 'utf-8');
    for (const line of envContent.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eqIdx = trimmed.indexOf('=');
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '').split('#')[0].trim();
      if (val) process.env[key] = val;
    }
  } catch { /* no .env file */ }
}
loadEnvSync();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATES_PATH = path.join(__script_dir, '../src/data/templates.json');
const THUMBS_DIR = path.join(__script_dir, '../uploads/thumbnails');

// Simple prompt for thumbnail generation (no reference image needed)
function thumbnailPrompt(template: { name: string; prompt: string; ratio: string }): string {
  // Extract the core style from the prompt and ask for a sample
  return `Create a sample/demo image showcasing the "${template.name}" style.
This should look like a professional example thumbnail that shows what this style produces.
Generate a beautiful example of this style applied to a portrait of a person.
Use ${template.ratio} aspect ratio.

Style reference: ${template.prompt.slice(0, 500)}

Make it visually striking and representative of this style. The image should work well as a small thumbnail preview.`;
}

async function generateWithGemini(prompt: string): Promise<Buffer> {
  const { VertexAI } = await import('@google-cloud/vertexai');

  const projectId = process.env.GEMINI_PROJECT_ID;
  if (!projectId) throw new Error('GEMINI_PROJECT_ID not set');

  const vertexAI = new VertexAI({ project: projectId, location: 'us-central1' });
  const model = vertexAI.getGenerativeModel({ model: 'gemini-2.5-flash-image' });

  console.log('    Calling Gemini...');
  const response = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ['IMAGE', 'TEXT'],
    } as Record<string, unknown>,
  });

  const candidates = response.response?.candidates;
  if (!candidates?.length) throw new Error('No candidates');

  for (const part of candidates[0].content?.parts ?? []) {
    if (part.inlineData?.data) {
      return Buffer.from(part.inlineData.data, 'base64');
    }
  }
  throw new Error('No image in response');
}

async function generateWithOpenAI(prompt: string): Promise<Buffer> {
  const OpenAI = (await import('openai')).default;
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  console.log('    Calling OpenAI...');
  const response = await client.images.generate({
    model: 'gpt-image-1',
    prompt,
    size: '1024x1024',
    response_format: 'b64_json',
  });

  const b64 = response.data?.[0]?.b64_json;
  if (!b64) throw new Error('No image data');
  return Buffer.from(b64, 'base64');
}

async function main() {
  const provider = process.env.AI_PROVIDER || 'gemini';
  console.log(`Using provider: ${provider}\n`);

  await fs.mkdir(THUMBS_DIR, { recursive: true });

  const raw = await fs.readFile(TEMPLATES_PATH, 'utf-8');
  const templates = JSON.parse(raw) as Array<{
    id: string;
    name: string;
    prompt: string;
    ratio: string;
    thumbnail: string | null;
  }>;

  let updated = false;

  for (const template of templates) {
    const thumbFile = `thumb_${template.id}.webp`;
    const thumbPath = path.join(THUMBS_DIR, thumbFile);

    // Check if local thumbnail already exists
    try {
      await fs.access(thumbPath);
      console.log(`[${template.id}] ${template.name} — thumbnail exists, skipping`);
      continue;
    } catch {
      // doesn't exist, generate it
    }

    console.log(`[${template.id}] ${template.name} — generating thumbnail...`);

    try {
      const prompt = thumbnailPrompt(template);
      const imageBuffer = provider === 'gemini'
        ? await generateWithGemini(prompt)
        : await generateWithOpenAI(prompt);

      // Convert to WebP thumbnail (480px wide for preview)
      const webpBuffer = await sharp(imageBuffer)
        .resize(480, null, { fit: 'inside', withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer();

      await fs.writeFile(thumbPath, webpBuffer);

      // Update template thumbnail to local path
      template.thumbnail = `/api/upload/serve/thumbnails/${thumbFile}`;
      updated = true;

      console.log(`    ✓ Saved (${(webpBuffer.length / 1024).toFixed(0)}KB)`);
    } catch (err) {
      console.error(`    ✗ Failed: ${err instanceof Error ? err.message : err}`);
    }

    // Small delay between API calls
    await new Promise(r => setTimeout(r, 1000));
  }

  if (updated) {
    await fs.writeFile(TEMPLATES_PATH, JSON.stringify(templates, null, 2));
    console.log('\n✓ templates.json updated with local thumbnail paths');
  } else {
    console.log('\nNo thumbnails needed generation.');
  }
}

main().catch(console.error);
