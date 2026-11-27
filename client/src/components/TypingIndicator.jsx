import Portrait from './Portrait.jsx';
import styles from './Messages.module.css';

/**
 * Three dots shown while waiting for Leonardo's reply (FR 3.3).
 * The dots animate only when the user hasn't asked for reduced motion (CSS handles this).
 * @returns {JSX.Element} The indicator.
 */
export default function TypingIndicator() {
  return (
    <li className={styles.leoRow}>
      <Portrait size="sm" decorative />
      <div className={styles.typing}>
        <span className="visually-hidden">Leonardo is thinking…</span>
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.dot} aria-hidden="true" />
      </div>
    </li>
  );
}
