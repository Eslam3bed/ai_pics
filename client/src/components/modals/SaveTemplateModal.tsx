import { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { cn } from '../../lib/cn';

interface SaveTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onSave: (name: string, prompt: string) => void | Promise<void>;
  loading?: boolean;
}

export function SaveTemplateModal({
  isOpen,
  onClose,
  initialPrompt = '',
  onSave,
  loading = false,
}: SaveTemplateModalProps) {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState(initialPrompt);

  const handleSave = async () => {
    if (!name.trim()) return;
    await onSave(name.trim(), prompt.trim());
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save as Template">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary" htmlFor="template-name">
            Template Name <span className="text-danger">*</span>
          </label>
          <input
            id="template-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Cinematic Portrait"
            className={cn(
              'w-full px-3 py-2 rounded-lg text-sm',
              'bg-bg-secondary border border-border text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:border-accent transition-colors',
            )}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-text-primary" htmlFor="template-prompt">
            Prompt
          </label>
          <textarea
            id="template-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            placeholder="Describe the style or scene..."
            className={cn(
              'w-full px-3 py-2 rounded-lg text-sm resize-none',
              'bg-bg-secondary border border-border text-text-primary placeholder:text-text-muted',
              'focus:outline-none focus:border-accent transition-colors',
            )}
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <Button variant="ghost" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button
            variant="accent"
            onClick={handleSave}
            disabled={!name.trim()}
            loading={loading}
          >
            Save Template
          </Button>
        </div>
      </div>
    </Modal>
  );
}
