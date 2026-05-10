import { useEffect, useState } from 'react';
import { deriveVariantUrls } from '../lib/imageVariants';
import { VARIANT_CHAIN } from '../lib/constants';

export interface UseProgressiveImageReturn {
  displaySrc: string | null;
  isSharp: boolean;
  loadedTier: number;
}

export function useProgressiveImage(src: string | null): UseProgressiveImageReturn {
  const [loadedTier, setLoadedTier] = useState<number>(-1);
  const [displaySrc, setDisplaySrc] = useState<string | null>(null);

  useEffect(() => {
    if (!src) {
      setDisplaySrc(null);
      setLoadedTier(-1);
      return;
    }

    // External URLs (http/https but not our serve prefix) — use as-is
    if (src.startsWith('http://') || src.startsWith('https://')) {
      setDisplaySrc(src);
      setLoadedTier(VARIANT_CHAIN.length); // mark as fully sharp
      return;
    }

    const variants = deriveVariantUrls(src);
    if (!variants) {
      // Not a managed URL, just show it
      setDisplaySrc(src);
      setLoadedTier(VARIANT_CHAIN.length);
      return;
    }

    // Reset for new src
    setDisplaySrc(null);
    setLoadedTier(-1);

    // Prefetch all variants in parallel; apply only if tier is monotonically higher
    let cancelled = false;

    VARIANT_CHAIN.forEach((label, tier) => {
      const url = variants[label];
      const img = new Image();
      img.src = url;
      img.onload = () => {
        if (cancelled) return;
        setLoadedTier((prev) => {
          if (tier > prev) {
            setDisplaySrc(url);
            return tier;
          }
          return prev;
        });
      };
    });

    // Also prefetch original
    const originalImg = new Image();
    originalImg.src = variants.original;
    originalImg.onload = () => {
      if (cancelled) return;
      const originalTier = VARIANT_CHAIN.length;
      setLoadedTier((prev) => {
        if (originalTier > prev) {
          setDisplaySrc(variants.original);
          return originalTier;
        }
        return prev;
      });
    };

    return () => {
      cancelled = true;
    };
  }, [src]);

  const isSharp = loadedTier >= VARIANT_CHAIN.length;

  return { displaySrc, isSharp, loadedTier };
}
