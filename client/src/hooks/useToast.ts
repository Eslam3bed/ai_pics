import { useCallback, useRef, useState } from 'react';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  message: string;
  type: ToastType;
  visible: boolean;
}

export interface UseToastReturn {
  toast: Toast;
  show: (message: string, type?: ToastType) => void;
  dismiss: () => void;
}

const DEFAULT_TOAST: Toast = { message: '', type: 'info', visible: false };
const AUTO_DISMISS_MS = 2500;

export function useToast(): UseToastReturn {
  const [toast, setToast] = useState<Toast>(DEFAULT_TOAST);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    setToast((t) => ({ ...t, visible: false }));
  }, []);

  const show = useCallback(
    (message: string, type: ToastType = 'info') => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToast({ message, type, visible: true });
      timerRef.current = setTimeout(dismiss, AUTO_DISMISS_MS);
    },
    [dismiss],
  );

  return { toast, show, dismiss };
}
