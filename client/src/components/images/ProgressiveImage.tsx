import { cn } from '../../lib/cn';
import { useProgressiveImage } from '../../hooks/useProgressiveImage';

interface ProgressiveImageProps {
  src: string | null;
  alt?: string;
  className?: string;
}

export function ProgressiveImage({ src, alt = '', className }: ProgressiveImageProps) {
  const { displaySrc, isSharp } = useProgressiveImage(src);

  if (!src) {
    return (
      <div className={cn('flex items-center justify-center bg-bg-tertiary text-text-muted text-sm', className)}>
        No image
      </div>
    );
  }

  // External URLs — plain img, no blur treatment
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn('object-cover', className)}
      />
    );
  }

  // Managed URL — progressive blur-up
  if (!displaySrc) {
    return (
      <div className={cn('bg-bg-tertiary animate-pulse', className)} />
    );
  }

  return (
    <img
      src={displaySrc}
      alt={alt}
      className={cn(
        'object-cover transition-all duration-500',
        !isSharp ? 'blur-md scale-105' : 'blur-0 scale-100',
        className,
      )}
    />
  );
}
