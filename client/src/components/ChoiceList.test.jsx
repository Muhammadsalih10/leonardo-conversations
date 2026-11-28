import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ChoiceList from './ChoiceList.jsx';

describe('ChoiceList (FR 3.2, FR 2.2)', () => {
  const choices = [
    { id: 'a', text: 'Tell me about painting', locked: false },
    {
      id: 'b',
      text: 'Ask about the flying machine',
      locked: true,
      lockedReason: 'Earn more trust',
    },
  ];

  it('calls onChoose with the id and text when a choice is clicked', async () => {
    const onChoose = vi.fn();
    render(<ChoiceList choices={choices} onChoose={onChoose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Tell me about painting' }));
    expect(onChoose).toHaveBeenCalledWith('a', 'Tell me about painting');
  });

  it('shows locked choices as disabled, with the reason', () => {
    render(<ChoiceList choices={choices} onChoose={() => {}} />);
    const locked = screen.getByRole('button', { name: /locked: ask about the flying machine/i });
    expect(locked).toBeDisabled();
    expect(within(locked).getByText('Earn more trust')).toBeInTheDocument();
  });

  it('disables every choice while waiting for a reply', () => {
    render(<ChoiceList choices={choices} onChoose={() => {}} disabled />);
    expect(screen.getByRole('button', { name: 'Tell me about painting' })).toBeDisabled();
  });

  it('renders nothing when there are no choices', () => {
    const { container } = render(<ChoiceList choices={[]} onChoose={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
