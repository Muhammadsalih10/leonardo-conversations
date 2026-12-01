import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';
import Portrait from './Portrait.jsx';
import styles from './EndingScreen.module.css';

/**
 * Shown when the conversation reaches an ending (FR 2.3, 4.2): which ending,
 * the user's key choices, how many endings they have found, and how to play again.
 * @param {object} props - Props.
 * @param {{id: string, title: string, description: string, keyChoices: string[]}} props.ending - The ending reached.
 * @param {Array<{id: string, title: string, found: boolean}>} props.endings - All endings with found flags.
 * @param {{entries: Array<object>, total: number}} props.notebook - Notebook progress.
 * @param {string} props.mood - Leonardo's final mood.
 * @param {() => void} props.onPlayAgain - Restarts the conversation.
 * @param {boolean} [props.isWaiting] - Disable the button while restarting.
 * @returns {JSX.Element} The screen.
 */
export default function EndingScreen({
  ending,
  endings,
  notebook,
  mood,
  onPlayAgain,
  isWaiting = false,
}) {
  const headingRef = useRef(null);
  const position = endings.findIndex((e) => e.id === ending.id) + 1;
  const foundCount = endings.filter((e) => e.found).length;

  // Move focus to the heading so screen-reader users hear which ending they reached.
  useEffect(() => {
    headingRef.current?.focus();
  }, [ending.id]);

  return (
    <main className={styles.screen}>
      <div className={styles.card}>
        <div className={styles.top}>
          <Portrait mood={mood} size="lg" />
          <p className={styles.kicker}>
            Ending {position} of {endings.length}
          </p>
          <h1 ref={headingRef} tabIndex={-1} className={styles.title}>
            {ending.title}
          </h1>
          <p className={styles.description}>{ending.description}</p>
        </div>

        {ending.keyChoices.length > 0 && (
          <section className={styles.panel} aria-labelledby="key-choices">
            <h2 id="key-choices" className="eyebrow">
              Your key choices
            </h2>
            <ol className={styles.choiceList}>
              {ending.keyChoices.map((choice, i) => (
                <li key={i}>{choice}</li>
              ))}
            </ol>
          </section>
        )}

        <section aria-labelledby="endings-found">
          <h2 id="endings-found" className="eyebrow">
            Endings found: {foundCount} of {endings.length}
          </h2>
          <ul className={styles.endings}>
            {endings.map((e) => (
              <li
                key={e.id}
                className={
                  e.id === ending.id ? styles.current : e.found ? styles.found : styles.lockedEnding
                }
              >
                {e.found ? (
                  <>
                    {e.title}
                    {e.id === ending.id && <span className="visually-hidden"> (this ending)</span>}
                  </>
                ) : (
                  <>
                    <Icon name="lock" size={16} />
                    <span>Not found yet</span>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>

        <p className={styles.notebook}>
          You collected{' '}
          <strong>
            {notebook.entries.length} of {notebook.total}
          </strong>{' '}
          notebook entries.
        </p>

        <div className={styles.actions}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onPlayAgain}
            disabled={isWaiting}
          >
            <Icon name="restart" />
            Talk to Leonardo again
          </button>
        </div>
      </div>
    </main>
  );
}
