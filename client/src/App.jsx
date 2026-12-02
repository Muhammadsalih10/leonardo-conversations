import { useState } from 'react';
import ChatScreen from './components/ChatScreen.jsx';
import EndingScreen from './components/EndingScreen.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import Landing from './components/Landing.jsx';
import { useConversation } from './hooks/useConversation.js';
import { useReducedMotion } from './hooks/useReducedMotion.js';

/**
 * Root component. Decides which screen to show:
 * the landing page, the chat, or the ending screen.
 * All conversation state comes from the useConversation hook.
 * @param {object} [props] - Props.
 * @param {import('./services/api.js').ConversationApi} [props.api] - API client (injected in tests).
 * @returns {JSX.Element} The app.
 */
export default function App({ api } = {}) {
  const reducedMotion = useReducedMotion();
  const conversation = useConversation({
    ...(api ? { api, minReplyDelay: 0 } : {}),
    ...(reducedMotion ? { minReplyDelay: 0 } : {}),
  });
  const [started, setStarted] = useState(false);
  const { status, view, error, isWaiting } = conversation;

  if (!started || !view) {
    return (
      <Landing
        onBegin={() => {
          setStarted(true);
          conversation.start();
        }}
        isStarting={started && status === 'loading'}
        error={started && status === 'error' ? error : null}
      />
    );
  }

  if (view.ending) {
    return (
      <>
        {error && (
          <div style={{ padding: '16px' }}>
            <ErrorBanner message={error} onRetry={conversation.retry} />
          </div>
        )}
        <EndingScreen
          ending={view.ending}
          endings={view.endings}
          notebook={view.notebook}
          mood={view.mood}
          onPlayAgain={conversation.restart}
          isWaiting={isWaiting}
        />
      </>
    );
  }

  return <ChatScreen conversation={conversation} />;
}
