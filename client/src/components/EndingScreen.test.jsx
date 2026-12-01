import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import EndingScreen from './EndingScreen.jsx';

describe('EndingScreen (FR 2.3, 4.2)', () => {
  const props = {
    ending: {
      id: 'door',
      title: 'Shown the Door',
      description: 'You sided with the Duke.',
      keyChoices: ['Agreed with the Duke'],
    },
    endings: [
      { id: 'apprentice', title: 'The Apprentice', found: false },
      { id: 'door', title: 'Shown the Door', found: true },
      { id: 'messenger', title: "The Duke's Messenger", found: false },
    ],
    notebook: { entries: [{}, {}], total: 4 },
    mood: 'wary',
  };

  it('names the ending, its position, key choices and progress', () => {
    render(<EndingScreen {...props} onPlayAgain={() => {}} />);
    expect(screen.getByRole('heading', { level: 1, name: 'Shown the Door' })).toHaveFocus();
    expect(screen.getByText('Ending 2 of 3')).toBeInTheDocument();
    expect(screen.getByText('Agreed with the Duke')).toBeInTheDocument();
    expect(screen.getByText('Endings found: 1 of 3')).toBeInTheDocument();
    expect(screen.getAllByText('Not found yet')).toHaveLength(2);
  });

  it('lets the user play again', async () => {
    const onPlayAgain = vi.fn();
    render(<EndingScreen {...props} onPlayAgain={onPlayAgain} />);
    await userEvent.click(screen.getByRole('button', { name: /talk to leonardo again/i }));
    expect(onPlayAgain).toHaveBeenCalled();
  });
});
