import { useEffect, useRef } from 'react';
import MessageBubble from './MessageBubble.jsx';
import TypingIndicator from './TypingIndicator.jsx';
import styles from './Messages.module.css';

/**
 * The conversation history (FR 3.1). It is an ARIA live region, so screen readers
 * announce each new message without the user having to move focus (NFR 2.2).
 * Scrolls to the newest message whenever the history changes.
 * @param {object} props - Props.
 * @param {Array<{id: string, speaker: string, text: string}>} props.messages - History from the API.
 * @param {string | null} [props.pendingText] - The user's message while it is being sent.
 * @param {boolean} [props.isWaiting] - Show the typing indicator.
 * @returns {JSX.Element} The list.
 */
export default function MessageList({ messages, pendingText = null, isWaiting = false }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isWaiting]);

  return (
    <ol
      className={styles.list}
      aria-live="polite"
      aria-relevant="additions"
      aria-label="Conversation"
    >
      {messages.map((m) => (
        <MessageBubble key={m.id} speaker={m.speaker} text={m.text} />
      ))}
      {pendingText && <MessageBubble speaker="user" text={pendingText} pending />}
      {isWaiting && <TypingIndicator />}
      <li ref={endRef} aria-hidden="true" className={styles.end} />
    </ol>
  );
}
