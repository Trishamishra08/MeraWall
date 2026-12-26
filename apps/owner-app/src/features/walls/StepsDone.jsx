/** Bar with how many of the tracking steps are finished. */
export function StepsDone({ wall, children }) {
  const total = wall.timeline.length;
  const done = wall.timeline.filter((s) => s.state === 'done').length;
  return (
    <div>
      <div role="progressbar" aria-label="Request progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} className="mb-2 h-1.5 overflow-hidden rounded-full bg-brand-tint">
        <div className="h-full rounded-full bg-brand" style={{ width: `${(done / total) * 100}%` }} />
      </div>
      <div className="flex items-center justify-between text-[11px] text-ink-soft"><span>{done} of {total} steps done</span>{children}</div>
    </div>
  );
}
