import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';

type SuccessAction = 'saved' | 'downloaded';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  action?: SuccessAction;
  onGenerateAnother: () => void;
  onGoToWorkspace: () => void;
}

const ACTION_CONFIG: Record<SuccessAction, { title: string; description: string; icon: string }> = {
  saved: {
    title: 'Image Saved!',
    description: 'Your image has been saved to your workspace and history.',
    icon: '💾',
  },
  downloaded: {
    title: 'Image Downloaded!',
    description: 'Your image has been downloaded to your device.',
    icon: '⬇️',
  },
};

export function SuccessModal({
  isOpen,
  onClose,
  action = 'saved',
  onGenerateAnother,
  onGoToWorkspace,
}: SuccessModalProps) {
  const config = ACTION_CONFIG[action];

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
      <div className="flex flex-col items-center gap-6 text-center">
        {/* Animated icon */}
        <div className="flex items-center justify-center w-16 h-16 rounded-full bg-success-soft border border-success animate-[bounceIn_0.4s_ease-out]">
          <span className="text-2xl">{config.icon}</span>
        </div>

        {/* Text */}
        <div className="flex flex-col gap-2">
          <h2 className="text-xl font-bold text-text-primary">{config.title}</h2>
          <p className="text-sm text-text-secondary max-w-xs">{config.description}</p>
        </div>

        {/* Actions */}
        <div className="flex flex-col items-center gap-3 w-full">
          <Button
            variant="accent"
            size="lg"
            className="w-full"
            onClick={() => {
              onGenerateAnother();
              onClose();
            }}
          >
            Generate Another Image
          </Button>

          <span className="text-text-muted text-xs">or</span>

          <Button
            variant="ghost"
            size="lg"
            className="w-full"
            onClick={() => {
              onGoToWorkspace();
              onClose();
            }}
          >
            Go to Workspace &amp; History
          </Button>
        </div>
      </div>

      <style>{`
        @keyframes bounceIn {
          0%   { opacity: 0; transform: scale(0.5); }
          60%  { opacity: 1; transform: scale(1.1); }
          100% { transform: scale(1); }
        }
      `}</style>
    </Modal>
  );
}
