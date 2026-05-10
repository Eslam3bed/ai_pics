export const ACCEPTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
export const VARIANT_CHAIN = ['1px', '10kb', '100kb', '720p'] as const;
export const CATEGORIES = ['all', 'portrait', 'editorial', 'artistic', 'fun', 'analysis'] as const;
export type Category = (typeof CATEGORIES)[number];
