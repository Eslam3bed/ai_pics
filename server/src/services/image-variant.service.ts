import sharp from 'sharp';
import { saveFile } from './storage.service.js';

export type VariantLabel = '1px' | '10kb' | '100kb' | '720p';

interface VariantTier {
  label: VariantLabel;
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

export async function generateVariants(baseKey: string, buffer: Buffer): Promise<Record<string, string>> {
  const results = await Promise.allSettled(
    VARIANT_TIERS.map((tier) => generateOne(baseKey, buffer, tier)),
  );

  const variants: Record<string, string> = {};
  VARIANT_TIERS.forEach((tier, i) => {
    if (results[i].status === 'fulfilled') {
      variants[tier.label] = `/api/upload/serve/${variantKeyFor(baseKey, tier.label)}`;
    } else {
      console.warn(`Variant ${tier.label} failed for ${baseKey}:`, (results[i] as PromiseRejectedResult).reason);
    }
  });

  return variants;
}
