// Small line icon drawn on a 16 x 16 grid. path is an SVG path, e.g. "M4 8h8".
// Icons are decorative (aria-hidden); the text next to them carries the meaning.
export default function Icon({ path, size = 14, className }) {
  return (
    <svg className={className} viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}
