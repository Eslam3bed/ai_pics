import type { VariantUrls } from '../types';

const SERVE_PREFIX = '/api/upload/serve/';

export function deriveVariantUrls(src: string): VariantUrls | null {
  if (!src.startsWith(SERVE_PREFIX)) {
    return null;
  }

  // Strip extension from the base path
  const withoutExt = src.replace(/\.[^/.]+$/, '');

  return {
    '1px': `${withoutExt}.1px.webp`,
    '10kb': `${withoutExt}.10kb.webp`,
    '100kb': `${withoutExt}.100kb.webp`,
    '720p': `${withoutExt}.720p.webp`,
    original: src,
  };
}
