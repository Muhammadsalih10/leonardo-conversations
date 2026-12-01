import Icon from './Icon.jsx';
import Portrait from './Portrait.jsx';
import styles from './Landing.module.css';

/**
 * The welcome screen: what this is, how long it takes, and one clear way to start
 * (NFR 1.1: a first-time user can begin within 10 seconds, with no sign-up).
 * @param {object} props - Props.
 * @param {() => void} props.onBegin - Starts (or resumes) the conversation.
 * @param {boolean} [props.isStarting] - Show a loading state on the button.
 * @param {string | null} [props.error] - Shown if starting failed.
 * @returns {JSX.Element} The landing page.
 */
export default function Landing({ onBegin, isStarting = false, error = null }) {
  return (
    <div className={styles.page}>
      <header className={styles.nav}>
        <span className={styles.brand}>Conversations with Leonardo</span>
        <a href="#how-it-works">How it works</a>
      </header>

      <main>
        <section className={styles.hero} aria-labelledby="hero-title">
          <div className={styles.copy}>
            <p className={styles.kicker}>Milan, 1495</p>
            <h1 id="hero-title" className={styles.title}>
              Step into Leonardo&apos;s workshop
            </h1>
            <p className={styles.lead}>
              Talk with Leonardo da Vinci while he works on The Last Supper. Ask about his art, his
              inventions and his secrets. Earn his trust, and he may open his notebooks to you.
            </p>
            <div className={styles.cta}>
              <button
                type="button"
                className={`btn btn-primary ${styles.begin}`}
                onClick={onBegin}
                disabled={isStarting}
                aria-busy={isStarting}
              >
                {isStarting ? 'Opening the workshop…' : 'Begin the conversation'}
                {!isStarting && <Icon name="send" />}
              </button>
              <span className={styles.meta}>10–15 minutes · no sign-up · 3 endings</span>
            </div>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
          </div>
          <div
            className={styles.art}
            role="img"
            aria-label="Portrait of Leonardo (illustration to come)"
          >
            <Portrait size="lg" decorative />
          </div>
        </section>

        <section id="how-it-works" className={styles.how} aria-labelledby="how-title">
          <h2 id="how-title" className={styles.howTitle}>
            How it works
          </h2>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNo} aria-hidden="true">
                1
              </span>
              <h3>Choose what to say</h3>
              <p>Pick a reply or type your own question.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNo} aria-hidden="true">
                2
              </span>
              <h3>Earn his trust</h3>
              <p>How you treat him changes what he will share.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNo} aria-hidden="true">
                3
              </span>
              <h3>Fill your notebook</h3>
              <p>Collect real facts and sources, then find all three endings.</p>
            </li>
          </ol>
        </section>
      </main>
    </div>
  );
}
