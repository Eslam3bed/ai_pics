import { Modal } from '../ui/Modal';
import { DropZone } from '../ui/DropZone';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFiles: (files: File[]) => void;
}

export function UploadModal({ isOpen, onClose, onFiles }: UploadModalProps) {
  const handleFiles = (files: File[]) => {
    onFiles(files);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Upload Image">
      <DropZone onFiles={handleFiles} />
    </Modal>
  );
}
