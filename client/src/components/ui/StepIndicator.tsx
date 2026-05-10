import { cn } from '../../lib/cn';

interface StepIndicatorProps {
  steps: number;
  current: number;
  className?: string;
}

export function StepIndicator({ steps, current, className }: StepIndicatorProps) {
  return (
    <div className={cn('flex items-center gap-2', className)} role="progressbar" aria-valuenow={current} aria-valuemin={0} aria-valuemax={steps - 1}>
      {Array.from({ length: steps }, (_, i) => {
        const isDone = i < current;
        const isActive = i === current;
        return (
          <span
            key={i}
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              isDone && 'bg-success w-2',
              isActive && 'bg-accent w-5',
              !isDone && !isActive && 'bg-transparent border border-border w-2',
            )}
          />
        );
      })}
    </div>
  );
}
