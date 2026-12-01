import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MAX_QUESTION_LENGTH } from '../constants.js';
import AskForm from './AskForm.jsx';

describe('AskForm (FR 6.1, NFR 5.4)', () => {
  it('sends the trimmed question and clears the box', async () => {
    const onAsk = vi.fn();
    render(<AskForm onAsk={onAsk} />);
    const input = screen.getByLabelText('Ask Leonardo your own question');
    await userEvent.type(input, '  Why mirror writing?  {Enter}');
    expect(onAsk).toHaveBeenCalledWith('Why mirror writing?');
    expect(input).toHaveValue('');
  });

  it('shows an error instead of sending an empty question', async () => {
    const onAsk = vi.fn();
    render(<AskForm onAsk={onAsk} />);
    await userEvent.click(screen.getByRole('button', { name: 'Send question' }));
    expect(onAsk).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Type a question first.');
    expect(screen.getByLabelText('Ask Leonardo your own question')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it(`limits questions to ${MAX_QUESTION_LENGTH} characters`, () => {
    render(<AskForm onAsk={() => {}} />);
    expect(screen.getByLabelText('Ask Leonardo your own question')).toHaveAttribute(
      'maxLength',
      String(MAX_QUESTION_LENGTH),
    );
  });
});
