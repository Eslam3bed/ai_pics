import { useCallback, useRef, useState } from 'react';
import { ACCEPTED_IMAGE_TYPES, MAX_FILE_SIZE_BYTES } from '../lib/constants';

export interface UseFileUploadReturn {
  files: File[];
  isDragging: boolean;
  error: string | null;
  previewUrl: string | null;
  openPicker: () => void;
  clear: () => void;
  dragHandlers: {
    onDragEnter: (e: React.DragEvent) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
  };
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
}

function validateFile(file: File, accept?: string[], maxSize?: number): string | null {
  const allowedTypes = accept ?? ACCEPTED_IMAGE_TYPES;
  const maxBytes = maxSize ?? MAX_FILE_SIZE_BYTES;

  if (!allowedTypes.includes(file.type)) {
    return `File type not allowed. Accepted: ${allowedTypes.join(', ')}`;
  }
  if (file.size > maxBytes) {
    return `File too large. Maximum size: ${Math.round(maxBytes / 1024 / 1024)}MB`;
  }
  return null;
}

export function useFileUpload(
  options: { accept?: string[]; maxSize?: number } = {},
): UseFileUploadReturn {
  const { accept, maxSize } = options;
  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const applyFiles = useCallback(
    (newFiles: File[]) => {
      setError(null);
      if (newFiles.length === 0) return;

      const file = newFiles[0];
      const validationError = validateFile(file, accept, maxSize);
      if (validationError) {
        setError(validationError);
        return;
      }

      setFiles([file]);
      const url = URL.createObjectURL(file);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    },
    [accept, maxSize],
  );

  const clear = useCallback(() => {
    setFiles([]);
    setError(null);
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    if (inputRef.current) inputRef.current.value = '';
  }, []);

  const openPicker = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const onInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const picked = Array.from(e.target.files ?? []);
      applyFiles(picked);
    },
    [applyFiles],
  );

  const onDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      const dropped = Array.from(e.dataTransfer.files);
      applyFiles(dropped);
    },
    [applyFiles],
  );

  return {
    files,
    isDragging,
    error,
    previewUrl,
    openPicker,
    clear,
    dragHandlers: { onDragEnter, onDragLeave, onDragOver, onDrop },
    onInputChange,
    inputRef,
  };
}
