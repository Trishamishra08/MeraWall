function LeafRule({ flip }) {
  return (
    <span className={`flex min-w-8 flex-1 items-center ${flip ? '-scale-x-100' : ''}`} aria-hidden="true">
      <span className="h-px flex-1 bg-gradient-to-r from-transparent to-leaf-rule" />
      <svg width="28" height="14" viewBox="0 0 28 14" className="mx-0.5 shrink-0">
        <path d="M8 7s3-4 8-4.5c-2 2.5-2 6.5 0 9C11 11 8 7 8 7Z" className="fill-leaf" />
        <path d="M16 7s3-3 8-3.5c-2 2-2 5 0 7C19 10 16 7 16 7Z" className="fill-leaf-light" />
        <circle cx="5" cy="7" r="1.2" className="fill-leaf" />
        <circle cx="2" cy="7" r=".8" className="fill-leaf-light" />
      </svg>
    </span>
  );
}

/** Jaipurio section title: Playfair 18px between leaf rules, with an optional link on the right. */
export function SectionHeading({ children, link, large }) {
  return (
    <div>
      <div className="flex items-center justify-center gap-1">
        <LeafRule />
        <h2 className={`px-1.5 text-center font-heading text-lg font-semibold leading-tight tracking-tight text-leaf-title ${large ? 'md:text-2xl' : ''}`}>{children}</h2>
        <LeafRule flip />
      </div>
      {link && <div className="flex justify-end text-[11px] font-medium text-brand md:text-xs">{link}</div>}
    </div>
  );
}
