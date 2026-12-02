/**
 * Brand motif taken from the logo mark: stacked horizontal "bricks".
 * Decorative only. Use sparingly: as a divider, or behind a heading.
 */
export function Bricks({ className = "" }: { className?: string }) {
  return (
    <span aria-hidden="true" className={`flex flex-col gap-1.5 ${className}`}>
      <span className="flex gap-1.5"><i className="h-2 w-10 rounded-[2px] bg-accent" /><i className="h-2 w-6 rounded-[2px] bg-accent" /></span>
      <span className="flex gap-1.5"><i className="h-2 w-6 rounded-[2px] bg-accent" /><i className="h-2 w-10 rounded-[2px] bg-accent" /></span>
    </span>
  );
}
