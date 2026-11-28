import Icon from './Icon.jsx';
import styles from './Composer.module.css';

/**
 * The user's reply options (FR 3.2). Locked choices are still shown, disabled,
 * with the reason, so users can see that trust unlocks more (FR 2.2).
 * @param {object} props - Props.
 * @param {Array<{id: string, text: string, locked: boolean, lockedReason?: string}>} props.choices - From the API.
 * @param {(choiceId: string, text: string) => void} props.onChoose - Called with the chosen option.
 * @param {boolean} [props.disabled] - Disable all choices (while waiting for a reply).
 * @returns {JSX.Element | null} The choices, or nothing when there are none.
 */
export default function ChoiceList({ choices, onChoose, disabled = false }) {
  if (choices.length === 0) return null;
  return (
    <ul className={styles.choices} aria-label="Reply options">
      {choices.map((choice) =>
        choice.locked ? (
          <li key={choice.id}>
            <button type="button" className={styles.locked} disabled>
              <Icon name="lock" size={16} />
              <span>
                <span className="visually-hidden">Locked: </span>
                {choice.text}
                <span className={styles.lockedReason}>{choice.lockedReason}</span>
              </span>
            </button>
          </li>
        ) : (
          <li key={choice.id}>
            <button
              type="button"
              className={styles.choice}
              disabled={disabled}
              onClick={() => onChoose(choice.id, choice.text)}
            >
              {choice.text}
            </button>
          </li>
        ),
      )}
    </ul>
  );
}
