import { cn } from '../../lib/cn';
import type { ToastType } from '../../hooks/useToast';

interface ToastProps {
  message: string;
  type?: ToastType;
  visible: boolean;
}

const typeClasses: Record<ToastType, string> = {
  success: 'border-success text-success',
  error: 'border-danger text-danger',
  info: 'border-accent text-accent',
};

export function Toast({ message, type = 'info', visible }: ToastProps) {
  return (
    <div
      aria-live="polite"
      className={cn(
        'fixed bottom-6 left-1/2 -translate-x-1/2 z-50',
        'flex items-center gap-3 px-5 py-3 rounded-lg',
        'bg-bg-card border-l-4 shadow-2xl text-sm font-medium',
        'transition-all duration-300',
        typeClasses[type],
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none',
      )}
    >
      {message}
    </div>
  );
}
