import styles from './Portrait.module.css';

/** What each mood looks like until the real sketch portraits are added. */
const MOODS = {
  neutral: { label: 'calm', className: styles.neutral },
  pleased: { label: 'pleased', className: styles.pleased },
  wary: { label: 'wary', className: styles.wary },
  delighted: { label: 'delighted', className: styles.delighted },
};

/**
 * Leonardo's portrait, whose expression follows his mood (FR 3.4).
 * Currently a monogram placeholder: swap the inner content for sketch images
 * (one per mood) once the illustrations exist.
 * @param {object} props - Props.
 * @param {'neutral' | 'pleased' | 'wary' | 'delighted'} [props.mood] - Current mood from the API.
 * @param {'sm' | 'md' | 'lg'} [props.size] - Display size.
 * @param {boolean} [props.decorative] - True when the name is already shown next to it.
 * @returns {JSX.Element} The portrait.
 */
export default function Portrait({ mood = 'neutral', size = 'md', decorative = false }) {
  const m = MOODS[mood] ?? MOODS.neutral;
  const a11y = decorative
    ? { 'aria-hidden': true }
    : { role: 'img', 'aria-label': `Leonardo, looking ${m.label}` };
  return (
    <div className={`${styles.portrait} ${styles[size]} ${m.className}`} data-mood={mood} {...a11y}>
      <span className={styles.initial}>L</span>
    </div>
  );
}
