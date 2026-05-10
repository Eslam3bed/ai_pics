import sharp from 'sharp';
import { saveFile } from './storage.service.js';

export type VariantLabel = 'placeholder' | 'thumb' | 'preview' | 'full';

type VariantTier = {
  label: VariantLabel;
  maxSizeBytes: number;
  maxDimension: number;
  quality: number;
};

const VARIANT_TIERS: VariantTier[] = [
  { label: 'placeholder', maxSizeBytes: 1, maxDimension: 1, quality: 20 },
  { label: 'thumb', maxSizeBytes: 10 * 1024, maxDimension: 64, quality: 40 },
  { label: 'preview', maxSizeBytes: 100 * 1024, maxDimension: 480, quality: 60 },
  { label: 'full', maxSizeBytes: Infinity, maxDimension: 1280, quality: 82 },
];

export function variantKeyFor(key: string, label: VariantLabel): string {
  const ext = '.webp';
  const base = key.replace(/\.[^.]+$/, '');
  return `${base}_${label}${ext}`;
}

async function generateVariant(
  buffer: Buffer,
  tier: VariantTier,
  key: string,
): Promise<{ label: VariantLabel; url: string }> {
  const variantBuffer = await sharp(buffer)
    .resize({ width: tier.maxDimension, height: tier.maxDimension, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: tier.quality })
    .toBuffer();

  const variantKey = variantKeyFor(key, tier.label);
  const url = await saveFile(variantKey, variantBuffer, 'image/webp');
  return { label: tier.label, url };
}

export type VariantsMap = Partial<Record<VariantLabel, string>>;

export async function generateVariants(key: string, buffer: Buffer): Promise<VariantsMap> {
  const results = await Promise.allSettled(
    VARIANT_TIERS.map((tier) => generateVariant(buffer, tier, key)),
  );

  const variants: VariantsMap = {};
  for (const result of results) {
    if (result.status === 'fulfilled') {
      variants[result.value.label] = result.value.url;
    } else {
      console.warn('[image-variant] Failed to generate variant:', result.reason);
    }
  }
  return variants;
}
