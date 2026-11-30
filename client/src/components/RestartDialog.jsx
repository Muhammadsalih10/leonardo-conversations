import { useEffect, useId, useRef } from 'react';
import styles from './Dialog.module.css';

/**
 * Asks the user to confirm before restarting, so progress isn't lost by accident (FR 3.6).
 * Accessible modal: focus moves into it, Tab stays inside, Escape cancels,
 * and focus returns to the button that opened it when it closes.
 * @param {object} props - Props.
 * @param {() => void} props.onConfirm - Restart.
 * @param {() => void} props.onCancel - Close without restarting.
 * @returns {JSX.Element} The dialog.
 */
export default function RestartDialog({ onConfirm, onCancel }) {
  const titleId = useId();
  const descId = useId();
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    cancelRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  /** @param {React.KeyboardEvent} event - Key press inside the dialog. */
  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
      return;
    }
    if (event.key === 'Tab') {
      const focusables = dialogRef.current.querySelectorAll('button');
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <div className={styles.backdrop} onClick={onCancel}>
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        onKeyDown={handleKeyDown}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id={titleId} className={styles.title}>
          Start the conversation again?
        </h2>
        <p id={descId} className={styles.body}>
          Leonardo will forget this conversation and your trust will reset. Endings you have already
          found are kept.
        </p>
        <div className={styles.actions}>
          <button ref={cancelRef} type="button" className="btn btn-ghost" onClick={onCancel}>
            Keep talking
          </button>
          <button type="button" className="btn btn-primary" onClick={onConfirm}>
            Restart
          </button>
        </div>
      </div>
    </div>
  );
}
