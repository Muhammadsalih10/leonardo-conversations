import Portrait from './Portrait.jsx';
import styles from './Messages.module.css';

/**
 * One line of the conversation (FR 3.1). Leonardo, the user and system events
 * each look different, and the speaker's name is always written out so the
 * difference isn't only visual. Text is rendered as text, never as HTML (NFR 5.4).
 * @param {object} props - Props.
 * @param {'leonardo' | 'user' | 'system'} props.speaker - Who said it.
 * @param {string} props.text - The message.
 * @param {boolean} [props.pending] - True for the user's message while it is being sent.
 * @returns {JSX.Element} The list item.
 */
export default function MessageBubble({ speaker, text, pending = false }) {
  if (speaker === 'system') {
    return (
      <li className={styles.system}>
        <span className="visually-hidden">Notice: </span>
        {text}
      </li>
    );
  }

  if (speaker === 'user') {
    return (
      <li className={styles.userRow} data-pending={pending || undefined}>
        <div className={styles.userBubble}>
          <span className={styles.userName}>You</span>
          {text}
        </div>
      </li>
    );
  }

  return (
    <li className={styles.leoRow}>
      <Portrait size="sm" decorative />
      <div className={styles.leoBubble}>
        <span className={styles.leoName}>Leonardo</span>
        {text}
      </div>
    </li>
  );
}
