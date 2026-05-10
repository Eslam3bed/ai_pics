import { cn } from '../../lib/cn';
import { useFileUpload } from '../../hooks/useFileUpload';

interface DropZoneProps {
  onFiles: (files: File[]) => void;
  accept?: string[];
  maxSize?: number;
  className?: string;
}

export function DropZone({ onFiles, accept, maxSize, className }: DropZoneProps) {
  const { isDragging, error, openPicker, dragHandlers, onInputChange, inputRef } = useFileUpload({
    accept,
    maxSize,
  });

  const handleDrop: typeof dragHandlers.onDrop = (e) => {
    dragHandlers.onDrop(e);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length > 0) onFiles(dropped);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onInputChange(e);
    const picked = Array.from(e.target.files ?? []);
    if (picked.length > 0) onFiles(picked);
  };

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <div
        {...dragHandlers}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center gap-4 p-10',
          'border-2 border-dashed rounded-xl transition-all duration-150 cursor-pointer',
          isDragging
            ? 'border-accent bg-accent-soft'
            : 'border-border bg-bg-secondary hover:border-accent/50 hover:bg-bg-hover',
        )}
        onClick={openPicker}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && openPicker()}
        aria-label="Upload image"
      >
        {/* Icon */}
        <div className="flex items-center justify-center w-14 h-14 rounded-full bg-bg-tertiary border border-border">
          <svg className="w-6 h-6 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
          </svg>
        </div>

        <div className="text-center">
          <p className="text-text-primary font-medium">
            {isDragging ? 'Drop your image here' : 'Drag & drop your image'}
          </p>
          <p className="text-text-muted text-sm mt-1">PNG, JPEG, or WebP up to 20MB</p>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openPicker();
          }}
          className="px-4 py-2 rounded-lg text-sm font-medium border border-border text-text-secondary hover:text-text-primary hover:border-accent/50 transition-colors bg-bg-tertiary"
        >
          Browse files
        </button>

        <input
          ref={inputRef}
          type="file"
          className="sr-only"
          accept={accept?.join(',') ?? 'image/png,image/jpeg,image/webp'}
          onChange={handleInputChange}
          tabIndex={-1}
        />
      </div>

      {error && (
        <p className="text-sm text-danger px-1">{error}</p>
      )}
    </div>
  );
}
