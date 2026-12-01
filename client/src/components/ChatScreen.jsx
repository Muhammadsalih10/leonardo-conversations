import { useEffect, useRef, useState } from 'react';
import AskForm from './AskForm.jsx';
import ChatHeader from './ChatHeader.jsx';
import ChoiceList from './ChoiceList.jsx';
import ErrorBanner from './ErrorBanner.jsx';
import MessageList from './MessageList.jsx';
import NotebookPanel from './NotebookPanel.jsx';
import RestartDialog from './RestartDialog.jsx';
import styles from './ChatScreen.module.css';

const NOTEBOOK_ID = 'notebook-panel';

/**
 * The main conversation screen: header, message history, reply options,
 * free-text box and notebook. It only displays the view from the API and
 * passes user actions back up; it holds no conversation logic itself.
 * @param {object} props - Props.
 * @param {ReturnType<typeof import('../hooks/useConversation.js').useConversation>} props.conversation - State and actions from useConversation.
 * @returns {JSX.Element} The screen.
 */
export default function ChatScreen({ conversation }) {
  const { view, error, isWaiting, pendingText, choose, ask, restart, retry } = conversation;
  const [notebookOpen, setNotebookOpen] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const replyHeadingRef = useRef(null);

  // When a reply arrives, the button the user clicked has gone, so focus would drop to
  // the page. Move it to the reply area so keyboard users can carry on (NFR 2.1).
  useEffect(() => {
    if (document.activeElement === document.body) replyHeadingRef.current?.focus();
  }, [view.history.length]);

  return (
    <div className={styles.screen}>
      <ChatHeader
        mood={view.mood}
        trust={view.trust}
        notebookCount={view.notebook.entries.length}
        notebookId={NOTEBOOK_ID}
        notebookOpen={notebookOpen}
        onToggleNotebook={() => setNotebookOpen((open) => !open)}
        onRestart={() => setConfirmRestart(true)}
      />

      <div className={styles.body}>
        <main className={styles.main}>
          <div className={styles.scroll}>
            <MessageList messages={view.history} pendingText={pendingText} isWaiting={isWaiting} />
          </div>

          <section className={styles.composer} aria-labelledby="reply-heading">
            {error && <ErrorBanner message={error} onRetry={retry} />}
            <h2 id="reply-heading" ref={replyHeadingRef} tabIndex={-1} className="eyebrow">
              Your reply
            </h2>
            <ChoiceList choices={view.choices} onChoose={choose} disabled={isWaiting} />
            {view.acceptsQuestions && <AskForm onAsk={ask} disabled={isWaiting} />}
          </section>
        </main>

        <NotebookPanel
          id={NOTEBOOK_ID}
          entries={view.notebook.entries}
          total={view.notebook.total}
          isOpen={notebookOpen}
          onClose={() => setNotebookOpen(false)}
        />
      </div>

      {confirmRestart && (
        <RestartDialog
          onCancel={() => setConfirmRestart(false)}
          onConfirm={() => {
            setConfirmRestart(false);
            restart();
          }}
        />
      )}
    </div>
  );
}
