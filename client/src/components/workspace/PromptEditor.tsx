import { cn } from '../../lib/cn';
import { Button } from '../ui/Button';
import { IconButton } from '../ui/IconButton';

interface PromptEditorProps {
  value: string;
  onChange: (value: string) => void;
  onGenerate: () => void;
  onAttach: () => void;
  loading?: boolean;
  placeholder?: string;
  className?: string;
}

export function PromptEditor({
  value,
  onChange,
  onGenerate,
  onAttach,
  loading = false,
  placeholder = 'Describe your image...',
  className,
}: PromptEditorProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !loading) {
      e.preventDefault();
      onGenerate();
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col gap-2 rounded-xl bg-bg-card border border-border p-3 focus-within:border-accent transition-colors',
        className,
      )}
    >
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        rows={4}
        className="w-full bg-transparent text-text-primary placeholder:text-text-muted text-sm resize-none focus:outline-none"
      />

      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {/* Attach button */}
          <IconButton size="sm" onClick={onAttach} title="Attach image" aria-label="Attach image">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18.375 12.739l-7.693 7.693a4.5 4.5 0 01-6.364-6.364l10.94-10.94A3 3 0 1119.5 7.372L8.552 18.32m.009-.01l-.01.01m5.699-9.941l-7.81 7.81a1.5 1.5 0 002.112 2.13" />
            </svg>
          </IconButton>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-text-muted hidden sm:block">⌘+Enter to generate</span>
          <Button
            variant="accent"
            size="sm"
            onClick={onGenerate}
            loading={loading}
            disabled={!value.trim()}
          >
            Generate
          </Button>
        </div>
      </div>
    </div>
  );
}
