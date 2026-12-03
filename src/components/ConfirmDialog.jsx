import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  anchorRect,
  returnFocus,
  onConfirm,
  onCancel,
}) {
  const panelRef = useRef(null);
  const returnFocusRef = useRef(returnFocus);
  const titleId = useId();
  const messageId = useId();
  const [position, setPosition] = useState(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const { width, height } = panel.getBoundingClientRect();
    const padding = 16;
    const gap = 10;
    const maxLeft = window.innerWidth - width - padding;
    const left = anchorRect
      ? Math.max(padding, Math.min(anchorRect.right - width, maxLeft))
      : Math.max(padding, (window.innerWidth - width) / 2);
    const below = anchorRect ? anchorRect.bottom + gap : (window.innerHeight - height) / 2;
    const top = anchorRect && below + height > window.innerHeight - padding
      ? Math.max(padding, anchorRect.top - height - gap)
      : Math.max(padding, below);

    setPosition({ left, top });
  }, [anchorRect]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCancel();
        return;
      }

      if (event.key !== 'Tab') return;
      const buttons = panelRef.current?.querySelectorAll('button');
      if (!buttons?.length) return;
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', onCancel);
    window.addEventListener('scroll', onCancel, true);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', onCancel);
      window.removeEventListener('scroll', onCancel, true);
    };
  }, [onCancel]);

  useEffect(() => () => {
    if (returnFocusRef.current?.isConnected) {
      returnFocusRef.current.focus();
    }
  }, []);

  return (
    <>
      <div className="admin-popover-backdrop" onClick={onCancel} aria-hidden="true" />
      <div
        ref={panelRef}
        className="admin-delete-popover"
        style={{
          left: position?.left ?? 0,
          top: position?.top ?? 0,
          visibility: position ? 'visible' : 'hidden',
        }}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={messageId}
      >
        <h2 id={titleId} className="text-sm font-semibold leading-5 text-primary">
          {title}
        </h2>
        <p id={messageId} className="mt-2 text-sm font-light leading-5 text-muted">
          {message}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="admin-popover-cancel" autoFocus>
            Cancel
          </button>
          <button type="button" onClick={onConfirm} className="admin-popover-delete">
            {confirmLabel}
          </button>
        </div>
      </div>
    </>
  );
}
