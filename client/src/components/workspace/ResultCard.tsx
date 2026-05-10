import { cn } from '../../lib/cn';
import type { GenerateResult } from '../../types';
import { ProgressiveImage } from '../images/ProgressiveImage';
import { Button } from '../ui/Button';

interface ResultCardProps {
  result: GenerateResult;
  onDownload?: (result: GenerateResult) => void;
  onSave?: (result: GenerateResult) => void;
  className?: string;
}

export function ResultCard({ result, onDownload, onSave, className }: ResultCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-xl overflow-hidden bg-bg-card border border-border',
        className,
      )}
    >
      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-bg-tertiary">
        <ProgressiveImage
          src={result.imageUrl}
          alt={result.prompt}
          className="w-full h-full"
        />
      </div>

      {/* Footer */}
      <div className="p-4 flex flex-col gap-3">
        <p className="text-sm text-text-secondary line-clamp-2">{result.prompt}</p>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="flex-1"
            onClick={() => onDownload?.(result)}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
            </svg>
            Download
          </Button>
          <Button
            variant="accent"
            size="sm"
            className="flex-1"
            onClick={() => onSave?.(result)}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
