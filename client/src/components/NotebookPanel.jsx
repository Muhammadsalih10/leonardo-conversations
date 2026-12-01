import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import styles from './NotebookPanel.module.css';

/**
 * The user's notebook of facts discovered in conversation, each with its source
 * (FR 5.1, 5.2). A sidebar on wide screens; a slide-over panel on phones,
 * opened from the header button.
 * @param {object} props - Props.
 * @param {string} props.id - Element id, referenced by the header button's aria-controls.
 * @param {Array<{id: string, title: string, summary: string, source: {label: string, url: string}, isNew?: boolean}>} props.entries - Found entries.
 * @param {number} props.total - How many entries exist.
 * @param {boolean} props.isOpen - Whether the phone panel is open.
 * @param {() => void} props.onClose - Closes the phone panel.
 * @returns {JSX.Element} The panel.
 */
export default function NotebookPanel({ id, entries, total, isOpen, onClose }) {
  const closeRef = useRef(null);
  const remaining = Math.max(0, total - entries.length);

  useEffect(() => {
    if (isOpen) closeRef.current?.focus();
  }, [isOpen]);

  return (
    <aside
      id={id}
      className={`${styles.panel} ${isOpen ? styles.open : ''}`}
      aria-labelledby={`${id}-title`}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isOpen) onClose();
      }}
    >
      <div className={styles.head}>
        <h2 id={`${id}-title`} className={styles.title}>
          Your notebook
        </h2>
        <span className={styles.count}>
          {entries.length} of {total} found
        </span>
        <button
          ref={closeRef}
          type="button"
          className={`btn btn-ghost btn-icon ${styles.close}`}
          aria-label="Close notebook"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>
      </div>
      <p className={styles.intro}>
        Facts you uncover in conversation are collected here, each with its source.
      </p>
      <ul className={styles.entries}>
        {entries.map((entry) => (
          <li key={entry.id} className={styles.entry}>
            {entry.isNew && <span className={styles.newTag}>New</span>}
            <h3 className={styles.entryTitle}>{entry.title}</h3>
            <p className={styles.summary}>{entry.summary}</p>
            {entry.source?.url ? (
              <a
                href={entry.source.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.source}
              >
                Source: {entry.source.label}
                <span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            ) : (
              <span className={styles.source}>Source: {entry.source?.label}</span>
            )}
          </li>
        ))}
        {remaining > 0 && <li className={styles.more}>{remaining} more to discover</li>}
      </ul>
    </aside>
  );
}
