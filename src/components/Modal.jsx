import { X } from 'lucide-react';

/**
 * Shared modal shell: fixed backdrop (click to close), centered card panel,
 * and a close button. Parent controls visibility by conditionally rendering.
 */
export default function Modal({ title, onClose, children, wide = false }) {
  return (
    <div
      className="modal-backdrop z-50 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`card modal-panel w-full ${
          wide ? 'max-w-2xl' : 'max-w-md'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-panel-header flex items-center justify-between px-6 py-5">
          <h2 className="text-lg font-semibold text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="header-icon-button"
          >
            <X size={18} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}
