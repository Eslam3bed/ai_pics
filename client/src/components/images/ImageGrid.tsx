import { cn } from '../../lib/cn';

interface ImageGridProps {
  children: React.ReactNode;
  className?: string;
}

export function ImageGrid({ children, className }: ImageGridProps) {
  return (
    <div className={cn('grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4', className)}>
      {children}
    </div>
  );
}
