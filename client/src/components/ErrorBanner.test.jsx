import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ErrorBanner from './ErrorBanner.jsx';

describe('ErrorBanner (FR 3.5)', () => {
  it('announces the error and retries on click', async () => {
    const onRetry = vi.fn();
    render(<ErrorBanner message="Leonardo stepped away." onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Leonardo stepped away.');
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
