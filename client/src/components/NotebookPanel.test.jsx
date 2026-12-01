import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import NotebookPanel from './NotebookPanel.jsx';

describe('NotebookPanel (FR 5.1, 5.2)', () => {
  const entries = [
    {
      id: 'mirror',
      title: 'Mirror writing',
      summary: 'Right to left.',
      source: { label: 'Kemp (2006)', url: 'https://example.org' },
      isNew: true,
    },
  ];

  it('shows progress, new tags and how many are left', () => {
    render(<NotebookPanel id="nb" entries={entries} total={4} isOpen={false} onClose={() => {}} />);
    expect(screen.getByText('1 of 4 found')).toBeInTheDocument();
    expect(screen.getByText('New')).toBeInTheDocument();
    expect(screen.getByText('3 more to discover')).toBeInTheDocument();
  });

  it('opens source links safely in a new tab', () => {
    render(<NotebookPanel id="nb" entries={entries} total={4} isOpen={false} onClose={() => {}} />);
    const link = screen.getByRole('link', { name: /kemp \(2006\)/i });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('closes with Escape when open on phones', async () => {
    const onClose = vi.fn();
    render(<NotebookPanel id="nb" entries={entries} total={4} isOpen onClose={onClose} />);
    expect(screen.getByRole('button', { name: 'Close notebook' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });
});
