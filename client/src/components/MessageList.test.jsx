import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import MessageList from './MessageList.jsx';

describe('MessageList (FR 3.1, NFR 2.2)', () => {
  const messages = [
    { id: '1', speaker: 'leonardo', text: 'Ah, a visitor.' },
    { id: '2', speaker: 'user', text: 'Hello Maestro' },
    { id: '3', speaker: 'system', text: 'New notebook entry: Mirror writing' },
  ];

  it('is a polite live region so new messages are announced', () => {
    render(<MessageList messages={messages} />);
    expect(screen.getByRole('list', { name: 'Conversation' })).toHaveAttribute(
      'aria-live',
      'polite',
    );
  });

  it('labels who said each message in text, not only by style', () => {
    render(<MessageList messages={messages} />);
    expect(screen.getByText('Leonardo')).toBeInTheDocument();
    expect(screen.getByText('You')).toBeInTheDocument();
    expect(screen.getByText('Notice:')).toBeInTheDocument();
  });

  it('renders message text as plain text, never HTML (NFR 5.4)', () => {
    const { container } = render(
      <MessageList
        messages={[{ id: 'x', speaker: 'user', text: '<img src=x onerror=alert(1)>' }]}
      />,
    );
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument();
  });

  it('shows the pending user message and typing indicator while waiting (FR 3.3)', () => {
    render(<MessageList messages={[]} pendingText="Is it true?" isWaiting />);
    expect(screen.getByText('Is it true?')).toBeInTheDocument();
    expect(screen.getByText('Leonardo is thinking…')).toBeInTheDocument();
  });
});
