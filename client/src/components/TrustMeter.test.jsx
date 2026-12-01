import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TrustMeter from './TrustMeter.jsx';

describe('TrustMeter (NFR 2.1)', () => {
  it('describes trust in words for screen readers', () => {
    render(<TrustMeter value={3} max={5} label="Warm" />);
    expect(
      screen.getByRole('img', { name: "Leonardo's trust in you: Warm, 3 out of 5" }),
    ).toBeInTheDocument();
  });

  it('shows one dot per trust point', () => {
    const { container } = render(<TrustMeter value={2} max={5} label="Neutral" />);
    expect(container.querySelectorAll('[class*="filled"]')).toHaveLength(2);
    expect(container.querySelectorAll('[class*="empty"]')).toHaveLength(3);
  });
});
