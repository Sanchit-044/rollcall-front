import { X } from 'lucide-react';

export default function Toast({ message, type, onClose }) {
  if (!message) return null;
  return (
    <div className={`toast ${type === 'error' ? 'toast-error' : ''}`}>
      <span>{message}</span>
      <button onClick={onClose} aria-label="Dismiss message">
        <X size={16} />
      </button>
    </div>
  );
}
