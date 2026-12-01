import { useEffect, useState } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';

/**
 * Tracks the user's "reduce motion" system setting (NFR 2.3).
 * Used to skip the artificial typing delay and animations.
 * @returns {boolean} True when the user prefers reduced motion.
 */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => getMatch()?.matches ?? false);

  useEffect(() => {
    const mql = getMatch();
    if (!mql) return undefined;
    const onChange = () => setReduced(mql.matches);
    mql.addEventListener?.('change', onChange);
    return () => mql.removeEventListener?.('change', onChange);
  }, []);

  return reduced;
}

/** @returns {MediaQueryList | null} The media query, or null where matchMedia is missing (tests, old browsers). */
function getMatch() {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(QUERY)
    : null;
}
