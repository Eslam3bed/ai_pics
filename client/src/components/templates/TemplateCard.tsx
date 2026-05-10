import { cn } from '../../lib/cn';
import type { Template } from '../../types';

interface TemplateCardProps {
  template: Template;
  layout?: 'grid' | 'list';
  onClick?: (template: Template) => void;
  className?: string;
}

export function TemplateCard({ template, layout = 'grid', onClick, className }: TemplateCardProps) {
  const handleClick = () => onClick?.(template);

  if (layout === 'list') {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={cn(
          'w-full flex items-center gap-3 p-3 rounded-lg text-left',
          'bg-bg-card border border-border hover:border-accent/50 hover:bg-bg-hover',
          'transition-all duration-150 cursor-pointer',
          className,
        )}
      >
        {/* Thumbnail */}
        <div className="w-12 h-12 rounded-md overflow-hidden flex-shrink-0 bg-bg-tertiary">
          {template.thumbnail ? (
            <img
              src={template.thumbnail}
              alt={template.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-text-muted text-xs">
              {template.ratio}
            </div>
          )}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-text-primary truncate">{template.name}</p>
          <p className="text-xs text-text-muted capitalize">{template.category}</p>
        </div>
      </button>
    );
  }

  // Grid layout
  return (
    <div
      className={cn(
        'group relative rounded-xl overflow-hidden bg-bg-card border border-border',
        'hover:border-accent/50 transition-all duration-200 cursor-pointer',
        className,
      )}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && handleClick()}
    >
      {/* Image area */}
      <div className="relative aspect-square bg-bg-tertiary overflow-hidden">
        {template.thumbnail ? (
          <img
            src={template.thumbnail}
            alt={template.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-text-muted text-sm">
            {template.ratio}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
          <span className="px-4 py-2 rounded-lg bg-accent text-white text-sm font-medium shadow-lg">
            Use Template
          </span>
        </div>

        {/* Ratio badge */}
        <span className="absolute top-2 right-2 px-2 py-0.5 rounded text-xs font-medium bg-black/60 text-white backdrop-blur-sm">
          {template.ratio}
        </span>
      </div>

      {/* Footer */}
      <div className="p-3">
        <p className="text-sm font-medium text-text-primary truncate">{template.name}</p>
        <p className="text-xs text-text-muted capitalize mt-0.5">{template.category}</p>
      </div>
    </div>
  );
}
