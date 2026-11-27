/** Stroke paths for each icon (24×24 viewBox). */
const PATHS = {
  restart: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
    </>
  ),
  send: (
    <>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </>
  ),
  book: <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z" />,
  lock: (
    <>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </>
  ),
  close: (
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </>
  ),
};

/**
 * A decorative line icon. Always hidden from screen readers: the button or text
 * next to it must carry the meaning (e.g. aria-label on icon-only buttons).
 * @param {object} props - Props.
 * @param {'restart' | 'send' | 'book' | 'lock' | 'close'} props.name - Which icon.
 * @param {number} [props.size] - Width and height in px.
 * @returns {JSX.Element} The SVG.
 */
export default function Icon({ name, size = 20 }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {PATHS[name]}
    </svg>
  );
}
