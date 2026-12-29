import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Download, Phone, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { mediaUrl, toPhotoData, whatsappLink } from '@merawall/client';
import { Button, Card, ErrorState, Field, Spinner, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { downloadCsv, downloadExcel } from './exportFile.js';

export function Page({ title, text, back, action, children }) {
  return (
    <div className="mx-auto max-w-[1280px] space-y-4 p-3 md:p-6">
      <title>{`${title} | Mera Wall`}</title>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          {back && <Link to={back} className="mb-1 inline-flex items-center gap-1 text-xs font-medium text-brand"><ArrowLeft size={14} aria-hidden="true" />Back</Link>}
          <h1 className="font-heading text-xl font-semibold text-brand-dark md:text-2xl">{title}</h1>
          {text && <p className="text-xs text-ink-soft">{text}</p>}
        </div>
        {action && <div className="flex flex-wrap gap-2">{action}</div>}
      </div>
      {children}
    </div>
  );
}

/** Loading, error, then the content. `children` is a function of the data. */
export function Loaded({ from, children }) {
  if (from.loading) return <Spinner />;
  if (from.error) return <ErrorState message={from.error.message} onRetry={from.reload} />;
  return children(from.data);
}

export function Panel({ title, action, children, className = '' }) {
  return (
    <Card as="section" className={`p-4 ${className}`}>
      {title && <div className="mb-3 flex items-center justify-between gap-3"><h2 className="font-heading text-base font-semibold">{title}</h2>{action}</div>}
      {children}
    </Card>
  );
}

export const Rows = ({ rows }) => (
  <dl className="divide-y divide-cream-line">
    {rows.filter(Boolean).map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-2 text-xs"><dt className="shrink-0 text-ink-soft">{k}</dt><dd className="min-w-0 break-words text-right font-medium">{v}</dd></div>)}
  </dl>
);

export const Problem = ({ children }) => (children ? <p role="alert" className="text-xs font-medium text-[#A3161A]">{children}</p> : null);

export function Select({ label, options, error, hint, all, value, ...rest }) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(aria) => (
        <select {...aria} value={value} {...rest} className={`min-h-10 w-full rounded-xl border bg-white px-3 text-[13px] ${error ? 'border-[#A3161A]' : 'border-cream-line'}`}>
          {all !== undefined && <option value="">{all}</option>}
          {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      )}
    </Field>
  );
}

export const Check = ({ label, hint, checked, onChange }) => (
  <label className="flex cursor-pointer items-start gap-2.5 py-1 text-[13px]">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 accent-[#8B2E3A]" />
    <span>{label}{hint && <span className="block text-[11px] text-ink-soft">{hint}</span>}</span>
  </label>
);

export function Modal({ title, onClose, children }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()} className="w-[min(94vw,520px)] rounded-2xl bg-white p-0 text-ink backdrop:bg-black/50">
      <div className="p-4 md:p-5">
        <div className="mb-3 flex items-center justify-between"><h2 className="font-heading text-lg font-semibold">{title}</h2><button type="button" aria-label="Close" onClick={() => ref.current.close()} className="flex size-9 items-center justify-center"><X size={18} /></button></div>
        {children}
      </div>
    </dialog>
  );
}

/** Asks for a reason before something is refused or cancelled. `onSend(reason)` closes the box by returning true. */
export function ReasonModal({ title, label = 'Reason', button, onSend, onClose, busy, error }) {
  const [reason, setReason] = useState('');
  return (
    <Modal title={title} onClose={onClose}>
      <form className="space-y-3" onSubmit={async (e) => { e.preventDefault(); if (await onSend(reason)) onClose(); }}>
        <Field label={label} error={error}>{(aria) => <textarea {...aria} autoFocus rows={3} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-cream-line px-3 py-2 text-[13px]" />}</Field>
        <Button type="submit" className="w-full" loading={busy}>{button}</Button>
      </form>
    </Modal>
  );
}

export const Contact = ({ mobile, whatsapp, text }) => (
  <div className="flex gap-2">
    <a href={`tel:+91${mobile}`} className={buttonClass('outline', 'flex-1')}><Phone size={15} aria-hidden="true" />Call</a>
    <a href={whatsappLink(whatsapp || mobile, text)} target="_blank" rel="noreferrer" className={buttonClass('outline', 'flex-1')}><WhatsAppIcon size={17} />WhatsApp</a>
  </div>
);

/** One picture with a built-in one to fall back on. `value` '' = built-in. */
export function PictureCard({ title, text, value, builtIn, error, onChange }) {
  const [problem, setProblem] = useState('');
  async function pick(e) {
    const [file] = e.target.files;
    e.target.value = '';
    setProblem('');
    if (!file) return;
    try { onChange(await toPhotoData(file, 1920)); } catch (err) { setProblem(err.message); }
  }
  return (
    <Card as="li" className="overflow-hidden">
      <img src={mediaUrl(value) || builtIn} alt="" className="aspect-[16/9] w-full object-cover" />
      <div className="space-y-2 p-3">
        <div><h3 className="text-[13px] font-semibold">{title}</h3><p className="text-[11px] text-ink-soft">{text}. {value ? 'Your picture' : 'Built-in picture'}.</p></div>
        <div className="flex flex-wrap gap-2">
          <label className={buttonClass('outline', '!min-h-8 !px-2.5 text-xs cursor-pointer focus-within:ring-2 focus-within:ring-brand')}><input type="file" accept="image/*" aria-label={`Change picture: ${title}`} onChange={pick} className="sr-only" /><Camera size={14} aria-hidden="true" />Change picture</label>
          {value && <Button variant="ghost" className="!min-h-8 !px-2.5 text-xs" aria-label={`Use built-in picture: ${title}`} onClick={() => onChange('')}>Use built-in</Button>}
        </div>
        {(problem || error) && <p role="alert" className="text-[10px] font-medium text-[#A3161A]">{problem || error}</p>}
      </div>
    </Card>
  );
}

export function PhotoInput({ label, photos, onChange, max = 1, maxSide, error }) {
  const [problem, setProblem] = useState('');
  async function add(e) {
    const files = [...e.target.files].slice(0, max - photos.length);
    e.target.value = '';
    setProblem('');
    try {
      onChange([...photos, ...(await Promise.all(files.map((f) => toPhotoData(f, maxSide))))]);
    } catch (err) {
      setProblem(err.message);
    }
  }
  return (
    <div>
      <p className="mb-1.5 text-xs font-medium">{label}</p>
      <div className="flex flex-wrap gap-2">
        {photos.map((p, i) => (
          <span key={i} className="relative"><img src={mediaUrl(p)} alt={`Added ${i + 1}`} className="h-20 w-28 rounded-lg object-cover" /><button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => onChange(photos.filter((_, n) => n !== i))} className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-white text-brand shadow"><Trash2 size={14} /></button></span>
        ))}
        {photos.length < max && (
          <label className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-sand text-[11px] text-brand focus-within:ring-2 focus-within:ring-brand">
            <input type="file" accept="image/*" multiple={max > 1} aria-label={label} onChange={add} className="sr-only" /><Camera size={18} aria-hidden="true" />Add photo
          </label>
        )}
      </div>
      {(problem || error) && <p className="mt-1 text-[10px] font-medium text-[#A3161A]">{problem || error}</p>}
    </div>
  );
}

/**
 * Columns: { label, cell(row), text(row) for search and export, only: 'export' }.
 * Shows a table on wide screens and cards on phones.
 */
export function DataTable({ columns, rows, link, empty, name, search = 'Search', filters }) {
  const [text, setText] = useState('');
  const [shown, setShown] = useState(50);
  const plain = (c, r) => (c.text ? c.text(r) : c.cell(r));
  const words = text.trim().toLowerCase();
  const found = words ? rows.filter((r) => columns.some((c) => String(plain(c, r) ?? '').toLowerCase().includes(words))) : rows;
  const visible = columns.filter((c) => c.only !== 'export');
  const file = () => [columns.map((c) => c.label), found.map((r) => columns.map((c) => plain(c, r)))];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <input type="search" aria-label={search} placeholder={search} value={text} onChange={(e) => setText(e.target.value)} className="min-h-10 min-w-0 flex-[1_1_220px] rounded-xl border border-cream-line bg-white px-3.5 text-[13px]" />
        {filters}
        {name && found.length > 0 && (
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => downloadExcel(name, ...file())}><Download size={15} aria-hidden="true" />Excel</Button>
            <Button variant="outline" onClick={() => downloadCsv(name, ...file())}>CSV</Button>
          </div>
        )}
      </div>
      <p role="status" className="text-[11px] text-ink-soft">{found.length} {found.length === 1 ? 'record' : 'records'}</p>
      {found.length === 0 && <Card className="p-8 text-center text-sm text-ink-soft">{rows.length ? 'Nothing matches.' : empty}</Card>}
      {found.length > 0 && (
        <>
          <Card className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-xs [&_button]:whitespace-nowrap">
              <thead className="border-b border-cream-line bg-cream-deep text-[11px] text-ink-soft"><tr>{visible.map((c) => <th key={c.label} scope="col" className="whitespace-nowrap px-3 py-2.5 font-medium">{c.label}</th>)}</tr></thead>
              <tbody className="divide-y divide-cream-line">
                {found.slice(0, shown).map((r, i) => (
                  <tr key={r.key ?? i} className="hover:bg-cream-deep/60">
                    {visible.map((c, n) => <td key={c.label} className="px-3 py-2.5 align-middle">{n === 0 && link ? <Link to={link(r)} className="whitespace-nowrap font-semibold text-brand hover:underline">{c.cell(r)}</Link> : c.cell(r)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
          <ul className="space-y-2.5 md:hidden">
            {found.slice(0, shown).map((r, i) => (
              <Card as="li" key={r.key ?? i} className="p-3">
                <div className="text-sm font-semibold text-brand">{link ? <Link to={link(r)} className="block">{visible[0].cell(r)}</Link> : visible[0].cell(r)}</div>
                <dl className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs">{visible.slice(1).map((c) => <div key={c.label} className="min-w-0"><dt className="text-[10px] text-ink-soft">{c.label}</dt><dd className="break-words">{c.cell(r) || '-'}</dd></div>)}</dl>
              </Card>
            ))}
          </ul>
          {found.length > shown && <Button variant="outline" className="w-full" onClick={() => setShown(shown + 100)}>Show more</Button>}
        </>
      )}
    </div>
  );
}
