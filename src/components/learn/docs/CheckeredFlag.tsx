/** A checkered flag on a pole: the mark for a race. Decorative; the race's
 * name is always beside it. Drawn in the current text colour. */
export default function CheckeredFlag({ className = "h-5 w-5" }: { className?: string }) {
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) if ((r + c) % 2 === 0) cells.push({ x: 6 + c * 3, y: 4 + r * 2.5 });
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className}>
      <path d="M5 21V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" />
      <rect x="6" y="4" width="15" height="10" fill="var(--color-paper-50)" />
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={c.x} y={c.y} width="3" height="2.5" fill="currentColor" />
      ))}
      <rect x="6" y="4" width="15" height="10" fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
