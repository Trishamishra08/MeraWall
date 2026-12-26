import { useId } from 'react';

export function Field({ label, error, hint, children }) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error || hint;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium">{label}</label>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': note ? noteId : undefined })}
      {note && <p id={noteId} className={`mt-1 text-[10px] ${error ? 'font-medium text-[#A3161A]' : 'text-ink-soft'}`}>{note}</p>}
    </div>
  );
}

export function TextInput({ label, error, hint, prefix, multiline, className = '', ...rest }) {
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <Field label={label} error={error} hint={hint}>
      {(aria) => (
        <div className={`flex items-center rounded-xl border bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 ${error ? 'border-[#A3161A]' : 'border-cream-line'}`}>
          {prefix && <span className="pl-3.5 text-ink-soft">{prefix}</span>}
          <Tag {...aria} {...rest} className={`min-h-10 w-full min-w-0 rounded-xl bg-transparent px-3 py-2 text-[16px] placeholder:text-[13px] outline-none placeholder:text-ink-soft/60 disabled:text-ink-soft ${className}`} />
        </div>
      )}
    </Field>
  );
}

export function ChoiceGroup({ label, name, options, value, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <label key={o.value} className="cursor-pointer">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} className="peer sr-only" />
            <span className="flex min-h-9 items-center rounded-xl border border-cream-line bg-white px-4 text-xs font-medium peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2">
              {o.label}
            </span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1 text-[10px] font-medium text-[#A3161A]">{error}</p>}
    </fieldset>
  );
}
