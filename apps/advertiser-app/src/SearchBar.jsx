import { Search } from 'lucide-react';

/** `children`: an optional button at the right end. */
export const SearchBar = ({ children, ...input }) => (
  <label className="flex items-center gap-2.5 rounded-2xl border border-[#DAD7E5] bg-white pl-4 pr-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
    <Search size={18} className="shrink-0 text-ink-soft" aria-hidden="true" />
    <input type="search" enterKeyHint="search" aria-label="Search walls" className="min-h-11 min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-[13px] placeholder:text-ink-soft" {...input} />
    {children}
  </label>
);
