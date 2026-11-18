import { useEffect, useState } from 'react';
import { getHealth } from './services/api.js';
import styles from './App.module.css';

/**
 * Decorative red-chalk sketch in the style of Leonardo's notebooks:
 * a Vitruvian circle-and-square construction. Hidden from screen readers.
 * @returns {JSX.Element} The SVG.
 */
function NotebookSketch() {
  return (
    <svg className={styles.sketch} viewBox="0 0 400 400" aria-hidden="true" focusable="false">
      <circle cx="200" cy="186" r="168" strokeWidth="2.2" opacity="0.5" />
      <circle cx="200" cy="186" r="172" strokeWidth="0.8" opacity="0.3" />
      <rect x="70" y="94" width="260" height="260" strokeWidth="2" opacity="0.45" />
      <path d="M70 94 L330 354 M330 94 L70 354" strokeWidth="0.9" opacity="0.28" />
      <path
        d="M200 18 L200 360 M32 224 L368 224"
        strokeWidth="0.9"
        opacity="0.3"
        strokeDasharray="3 6"
      />
      <circle cx="200" cy="224" r="86" strokeWidth="0.9" opacity="0.22" />
      <circle cx="200" cy="186" r="4" strokeWidth="1.6" opacity="0.6" />
      <path d="M70 372 L330 372" strokeWidth="1.2" opacity="0.5" />
    </svg>
  );
}

/**
 * Root component. A placeholder that proves the frontend can reach the backend,
 * styled with the project's Leonardo design tokens. It will be replaced by the
 * real landing and chat screens (FR 3.1).
 * @returns {JSX.Element} The app shell.
 */
export default function App() {
  const [apiStatus, setApiStatus] = useState('checking…');

  useEffect(() => {
    getHealth()
      .then((data) => setApiStatus(data.status))
      .catch(() => setApiStatus('unavailable'));
  }, []);

  const statusClass =
    apiStatus === 'ok'
      ? styles.statusOk
      : apiStatus === 'unavailable'
        ? styles.statusDown
        : styles.statusWaiting;

  return (
    <div className={styles.page}>
      <NotebookSketch />
      <main className={styles.card}>
        <p className={styles.kicker}>Milan, 1495</p>
        <h1 className={styles.title}>Conversations with Leonardo</h1>
        <div className={styles.rule} aria-hidden="true" />
        <p className={styles.lead}>
          The workshop is being prepared. Soon you will be able to talk with Leonardo da Vinci, earn
          his trust and uncover the secrets in his notebooks.
        </p>
        <p className={`${styles.status} ${statusClass}`} role="status">
          <span className={styles.dot} aria-hidden="true" />
          Workshop server: <strong>{apiStatus}</strong>
        </p>
      </main>
      <p className={styles.footer}>Starter project · see CONTRIBUTING.md to get involved</p>
    </div>
  );
}
