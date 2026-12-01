import styles from './ErrorBanner.module.css';

/**
 * A friendly, in-character error with a Retry button (FR 3.5, NFR 6.2).
 * Uses role="alert" so screen readers announce it immediately.
 * @param {object} props - Props.
 * @param {string} props.message - What went wrong, in plain words.
 * @param {() => void} props.onRetry - Repeats the failed action.
 * @returns {JSX.Element} The banner.
 */
export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className={styles.banner} role="alert">
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}
