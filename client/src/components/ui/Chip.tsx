import { cn } from '../../lib/cn';

interface ChipProps {
  selected?: boolean;
  onClick?: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export function Chip({ selected = false, onClick, icon, children, className }: ChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all duration-150 cursor-pointer',
        selected
          ? 'bg-accent text-white border border-accent'
          : 'bg-transparent border border-border text-text-secondary hover:text-text-primary hover:border-accent/50',
        className,
      )}
    >
      {icon && <span className="text-xs">{icon}</span>}
      {children}
    </button>
  );
}
