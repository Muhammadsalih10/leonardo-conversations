import { useId, useState } from 'react';
import Icon from './Icon.jsx';
import { MAX_QUESTION_LENGTH } from '../constants.js';
import styles from './Composer.module.css';

/**
 * Free-text question box (FR 6.1). Validates on the client for quick feedback;
 * the server validates again because client checks can be bypassed (NFR 5.1).
 * @param {object} props - Props.
 * @param {(text: string) => void} props.onAsk - Called with the trimmed question.
 * @param {boolean} [props.disabled] - Disable while waiting for a reply.
 * @returns {JSX.Element} The form.
 */
export default function AskForm({ onAsk, disabled = false }) {
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const inputId = useId();
  const errorId = useId();
  const remaining = MAX_QUESTION_LENGTH - text.length;

  /** @param {React.FormEvent} event - Submit event. */
  function handleSubmit(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      setError('Type a question first.');
      return;
    }
    setError(null);
    onAsk(trimmed);
    setText('');
  }

  return (
    <form className={styles.askForm} onSubmit={handleSubmit} noValidate>
      <label htmlFor={inputId} className="visually-hidden">
        Ask Leonardo your own question
      </label>
      <div className={styles.askRow}>
        <input
          id={inputId}
          className={styles.askInput}
          type="text"
          value={text}
          maxLength={MAX_QUESTION_LENGTH}
          placeholder="Or ask your own question…"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          disabled={disabled}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError(null);
          }}
        />
        <button
          type="submit"
          className="btn btn-primary btn-icon"
          aria-label="Send question"
          disabled={disabled}
        >
          <Icon name="send" />
        </button>
      </div>
      {error && (
        <p id={errorId} className={styles.askError} role="alert">
          {error}
        </p>
      )}
      {remaining <= 50 && (
        <p className={styles.askCount} aria-live="polite">
          {remaining} characters left
        </p>
      )}
    </form>
  );
}
