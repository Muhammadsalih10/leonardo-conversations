import { render, screen } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import App from './App.jsx';

afterEach(() => vi.restoreAllMocks());

describe('App', () => {
  it('shows the API status from the backend', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok' }),
    });
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /conversations with leonardo/i }),
    ).toBeInTheDocument();
    expect(await screen.findByText('ok')).toBeInTheDocument();
  });

  it('shows "unavailable" when the backend is down (FR 3.5)', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network'));
    render(<App />);
    expect(await screen.findByText('unavailable')).toBeInTheDocument();
  });
});
