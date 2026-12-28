import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { WALL_TYPE_OPTIONS } from '@merawall/shared';
import { Button, ChoiceGroup, Sheet } from '@merawall/ui';
import { STATUS_FILTERS, citiesOf } from './wallFilter.js';

function FilterSheet({ filter, walls, onApply, onClose }) {
  const [draft, setDraft] = useState(filter);
  const bind = (name) => ({ name, value: draft[name], onChange: (value) => setDraft({ ...draft, [name]: value }) });
  const cities = citiesOf(walls);
  return (
    <Sheet title="Filter walls" onClose={onClose}>
      <div className="space-y-4">
        <ChoiceGroup label="Status" options={STATUS_FILTERS} {...bind('show')} />
        <ChoiceGroup label="Wall type" options={[{ value: '', label: 'All' }, ...WALL_TYPE_OPTIONS]} {...bind('type')} />
        {cities.length > 1 && <ChoiceGroup label="City" options={[{ value: '', label: 'All' }, ...cities.map((c) => ({ value: c, label: c }))]} {...bind('city')} />}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button variant="outline" onClick={() => onApply({ search: filter.search, show: '', type: '', city: '' })}>Clear</Button>
          <Button onClick={() => onApply(draft)}>Show walls</Button>
        </div>
      </div>
    </Sheet>
  );
}

/** Search box with a filter button. `live` searches while typing; otherwise it waits for Enter. */
export function WallSearch({ filter, walls, onChange, live = false }) {
  const [typed, setTyped] = useState('');
  const [open, setOpen] = useState(false);
  const text = live ? filter.search : typed;
  const active = [filter.type, filter.city].filter(Boolean).length;
  return (
    <div className="flex h-11 items-center rounded-xl border border-[#E3BDB6] bg-white shadow-card focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <form role="search" onSubmit={(e) => { e.preventDefault(); onChange({ ...filter, search: text.trim() }); }} className="flex h-full min-w-0 flex-1 items-center">
        <button type="submit" aria-label="Search" className="flex h-full shrink-0 items-center pl-3.5 pr-2.5 text-brand"><Search size={18} /></button>
        <input
          type="search" enterKeyHint="search" aria-label="Search my walls" placeholder="Search by ID, city, wall type..." value={text}
          onChange={(e) => (live ? onChange({ ...filter, search: e.target.value }) : setTyped(e.target.value))}
          className="h-full min-w-0 flex-1 text-ellipsis bg-transparent pr-2 text-[16px] outline-none placeholder:text-[13px] placeholder:text-ink-soft"
        />
      </form>
      <button type="button" onClick={() => setOpen(true)} aria-label={active ? `Filter walls, ${active} on` : 'Filter walls'} className="relative flex h-full w-11 shrink-0 items-center justify-center text-brand before:absolute before:inset-y-2.5 before:left-0 before:w-px before:bg-cream-line">
        <SlidersHorizontal size={18} aria-hidden="true" />
        {active > 0 && <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-brand text-[9px] font-semibold text-white">{active}</span>}
      </button>
      {open && <FilterSheet filter={{ ...filter, search: text.trim() }} walls={walls} onClose={() => setOpen(false)} onApply={(next) => { setOpen(false); onChange(next); }} />}
    </div>
  );
}
