import Icon from './Icon.jsx';
import Portrait from './Portrait.jsx';
import TrustMeter from './TrustMeter.jsx';
import styles from './ChatHeader.module.css';

/**
 * Top bar of the chat: Leonardo's portrait and name, the trust meter,
 * the notebook button (phones only) and Restart.
 * @param {object} props - Props.
 * @param {string} props.mood - Leonardo's current mood.
 * @param {{value: number, max: number, label: string}} props.trust - Trust from the API.
 * @param {number} props.notebookCount - Number of notebook entries found.
 * @param {string} props.notebookId - id of the notebook panel (for aria-controls).
 * @param {boolean} props.notebookOpen - Whether the phone notebook panel is open.
 * @param {() => void} props.onToggleNotebook - Opens/closes the notebook on phones.
 * @param {() => void} props.onRestart - Opens the restart confirmation.
 * @returns {JSX.Element} The header.
 */
export default function ChatHeader({
  mood,
  trust,
  notebookCount,
  notebookId,
  notebookOpen,
  onToggleNotebook,
  onRestart,
}) {
  return (
    <header className={styles.header}>
      <div className={styles.identity}>
        <Portrait mood={mood} />
        <div>
          <h1 className={styles.name}>Leonardo da Vinci</h1>
          <p className={styles.place}>Milan, 1495 · his workshop</p>
        </div>
      </div>
      <TrustMeter value={trust.value} max={trust.max} label={trust.label} />
      <div className={styles.actions}>
        <button
          type="button"
          className={`btn btn-ghost ${styles.notebookButton}`}
          aria-controls={notebookId}
          aria-expanded={notebookOpen}
          onClick={onToggleNotebook}
        >
          <Icon name="book" />
          <span>Notebook</span>
          <span className={styles.badge}>
            {notebookCount}
            <span className="visually-hidden"> entries</span>
          </span>
        </button>
        {/* aria-label keeps the full name even when the visible word is hidden on phones. */}
        <button
          type="button"
          className="btn btn-ghost"
          aria-label="Restart conversation"
          onClick={onRestart}
        >
          <Icon name="restart" />
          <span className={styles.restartLabel}>Restart</span>
        </button>
      </div>
    </header>
  );
}
