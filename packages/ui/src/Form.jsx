import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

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

/** Ten digits of an Indian mobile number: typing, pasting and autofill may bring a leading 0, +91 or spaces. */
export function mobileDigits(value) {
  const digits = value.replace(/\D/g, '').replace(/^0+/, '');
  return (digits.length > 10 ? digits.replace(/^91/, '').replace(/^0+/, '') : digits).slice(0, 10);
}

/** `type="tel"` or the prefix "+91" makes it a mobile number field. `type="password"` gets an eye that shows what was typed.
 * `startEmpty`: the browser may offer a saved sign-in, but does not fill it in by itself. */
export function TextInput({ label, error, hint, prefix, multiline, startEmpty = false, className = '', ...rest }) {
  // Browsers ignore autocomplete="off" for sign-ins, but never fill a read-only field. It opens as soon as the person goes to it.
  const [locked, setLocked] = useState(startEmpty);
  const open = () => setLocked(false);
  const [shown, setShown] = useState(false);
  const secret = rest.type === 'password';
  if (secret && shown) rest = { ...rest, type: 'text', autoCapitalize: 'none', spellCheck: false };
  if (rest.type === 'tel' || prefix === '+91') {
    const { onChange } = rest;
    // No maxLength: it would cut the end of a pasted number before the 0 or +91 is removed.
    rest = { ...rest, type: 'tel', maxLength: undefined, onChange: (e) => { e.target.value = mobileDigits(e.target.value); onChange?.(e); } };
  }
  const Tag = multiline ? 'textarea' : 'input';
  return (
    <Field label={label} error={error} hint={hint}>
      {(aria) => (
        <div className={`flex items-center rounded-xl border bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 ${error ? 'border-[#A3161A]' : 'border-cream-line'}`}>
          {prefix && <span className="pl-3.5 text-ink-soft">{prefix}</span>}
          <Tag {...aria} {...rest} {...(locked && { readOnly: true, onFocus: open, onPointerDown: open })} className={`min-h-10 w-full min-w-0 rounded-xl bg-transparent px-3 py-2 text-[16px] placeholder:text-[13px] outline-none placeholder:text-ink-soft/60 disabled:text-ink-soft ${className}`} />
          {secret && (
            <button type="button" aria-label={shown ? 'Hide password' : 'Show password'} onClick={() => setShown(!shown)} className="flex size-10 shrink-0 items-center justify-center rounded-xl text-ink-soft hover:text-brand">
              {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          )}
        </div>
      )}
    </Field>
  );
}

export function ChoiceGroup({ label, name, options, value, onChange, error }) {
  const noteId = useId();
  return (
    // Can take focus, so a form can bring the person to a choice that is missing.
    <fieldset role="radiogroup" tabIndex={-1} aria-invalid={Boolean(error)} aria-describedby={error ? noteId : undefined} className="outline-none">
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
      {error && <p id={noteId} className="mt-1 text-[10px] font-medium text-[#A3161A]">{error}</p>}
    </fieldset>
  );
}
