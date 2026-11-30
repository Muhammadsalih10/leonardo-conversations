import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RestartDialog from './RestartDialog.jsx';

describe('RestartDialog (FR 3.6)', () => {
  it('is a labelled modal that focuses the safe option first', () => {
    render(<RestartDialog onConfirm={() => {}} onCancel={() => {}} />);
    const dialog = screen.getByRole('dialog', { name: 'Start the conversation again?' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Keep talking' })).toHaveFocus();
  });

  it('cancels with Escape', async () => {
    const onCancel = vi.fn();
    render(<RestartDialog onConfirm={() => {}} onCancel={onCancel} />);
    await userEvent.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalled();
  });

  it('keeps Tab focus inside the dialog', async () => {
    render(<RestartDialog onConfirm={() => {}} onCancel={() => {}} />);
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Restart' })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole('button', { name: 'Keep talking' })).toHaveFocus();
  });

  it('confirms with the Restart button', async () => {
    const onConfirm = vi.fn();
    render(<RestartDialog onConfirm={onConfirm} onCancel={() => {}} />);
    await userEvent.click(screen.getByRole('button', { name: 'Restart' }));
    expect(onConfirm).toHaveBeenCalled();
  });
});
