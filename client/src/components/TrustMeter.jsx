import styles from './TrustMeter.module.css';

/**
 * Shows how much Leonardo trusts the user as filled dots plus a word,
 * so the meaning never depends on colour alone (NFR 2.1).
 * @param {object} props - Props.
 * @param {number} props.value - Current trust.
 * @param {number} props.max - Maximum trust.
 * @param {string} props.label - Word for the current level, e.g. "Warm".
 * @param {boolean} [props.compact] - Smaller version for the mobile header.
 * @returns {JSX.Element} The meter.
 */
export default function TrustMeter({ value, max, label, compact = false }) {
  const dots = Array.from({ length: max }, (_, i) => i < value);
  return (
    <div
      className={`${styles.meter} ${compact ? styles.compact : ''}`}
      role="img"
      aria-label={`Leonardo's trust in you: ${label}, ${value} out of ${max}`}
    >
      <span className={styles.caption} aria-hidden="true">
        Trust
      </span>
      <span className={styles.dots} aria-hidden="true">
        {dots.map((filled, i) => (
          <span key={i} className={filled ? styles.filled : styles.empty} />
        ))}
      </span>
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
    </div>
  );
}
