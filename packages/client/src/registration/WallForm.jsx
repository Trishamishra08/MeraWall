import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AD_MEDIUMS, WALL_TYPES, MEDIA_LIMITS, PHOTO_SLOTS, fieldErrors, ownerStepSchema, wallLocationSchema, wallStepSchema } from '@merawall/shared';
import { Button } from '@merawall/ui';
import { useSession } from '../session.jsx';
import { upload } from '../lib/api.js';
import { shrinkPhoto } from '../lib/photo.js';
import { clearDraft, loadDraft, saveDraft } from './draft.js';
import { MediaStep, OwnerStep, ReviewStep, WallStep } from './steps.jsx';

/** Home links such as /walls/new?wallType=SHOP open the form with that option chosen. */
const PRESETS = { wallType: WALL_TYPES, adMedium: AD_MEDIUMS };
const presetFrom = (params) => Object.fromEntries(
  Object.keys(PRESETS).map((k) => [k, params.get(k)]).filter(([k, v]) => v && v in PRESETS[k]),
);

const check = (schema, value) => {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrors(result.error);
};

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm'];
/** What is wrong with a picked file, or ''. A phone that names no type is left to the server, which reads the bytes. */
function fileProblem(slot, { type, size }) {
  if (slot === 'video') {
    if (type && !VIDEO_TYPES.includes(type)) return 'Use an MP4, MOV or WebM video';
    return size > MEDIA_LIMITS.videoBytes ? 'Video must be under 50 MB' : '';
  }
  if (type && !PHOTO_TYPES.includes(type)) return 'Use a JPG, PNG or WebP photo';
  return size > MEDIA_LIMITS.photoBytes ? 'Photo must be under 10 MB' : '';
}

function checkMedia(form, files) {
  // Number('') is 0, a real coordinate, so an empty box must be caught here.
  const errors = check(wallLocationSchema, { lat: form.lat.trim() || NaN, lng: form.lng.trim() || NaN });
  for (const key of ['lat', 'lng']) if (errors[key] && !form[key].trim()) errors[key] = 'Location is required';
  for (const s of PHOTO_SLOTS) if (!files[s.key]) errors[s.key] = `${s.label} is required`;
  for (const [slot, file] of Object.entries(files)) {
    const problem = fileProblem(slot, file);
    if (problem) errors[slot] = problem;
  }
  return errors;
}

const STEPS = [
  { title: 'Owner', View: OwnerStep, check: (form) => check(ownerStepSchema, form), fields: Object.keys(ownerStepSchema.shape) },
  { title: 'Wall', View: WallStep, check: (form) => check(wallStepSchema, form), fields: Object.keys(wallStepSchema.shape) },
  { title: 'Photos', View: MediaStep, check: checkMedia, fields: ['lat', 'lng', 'video', ...PHOTO_SLOTS.map((s) => s.key)] },
  { title: 'Review', View: ReviewStep, check: () => ({}), fields: [] },
];

function Progress({ step }) {
  return (
    <ol className="flex px-4 pt-3">
      {STEPS.map((s, i) => (
        <li key={s.title} aria-current={i === step ? 'step' : undefined} className={`flex-1 border-t-4 pt-1.5 text-center text-[10px] font-medium ${i <= step ? 'border-brand text-brand' : 'border-cream-line text-ink-soft'}`}>{s.title}</li>
      ))}
    </ol>
  );
}

/**
 * The four registration steps. The page around it supplies `header(back, sending)`, `onExit` for the first
 * step's back button, and `onDone(lead)`.
 */
export function WallForm({ header, onExit, onDone, className = '' }) {
  const { owner, refresh } = useSession();
  const [params] = useSearchParams();
  const [form, setForm] = useState(() => loadDraft(owner, presetFrom(params)));
  const [files, setFiles] = useState({});
  const [errors, setErrors] = useState({});
  const [refusals, setRefusals] = useState(0);
  const [step, setStep] = useState(0);
  const [progress, setProgress] = useState(null);
  const [failure, setFailure] = useState('');
  const body = useRef(null);
  const sending = progress !== null;

  useEffect(() => { saveDraft(owner.id, form); }, [owner.id, form]);
  useEffect(() => { window.scrollTo(0, 0); }, [step]);
  // Only when a step is refused: clearing one error while typing must not move the cursor.
  useEffect(() => { if (refusals) body.current?.querySelector('[aria-invalid=true]')?.focus(); }, [refusals]);

  const forget = (keys) => setErrors((old) => (keys.some((k) => old[k]) ? Object.fromEntries(Object.entries(old).filter(([k]) => !keys.includes(k))) : old));
  const refuse = (found) => { setErrors(found); setRefusals((n) => n + 1); };
  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    // Whether the area fits depends on the length and height.
    forget([...Object.keys(patch), ...('lengthFt' in patch || 'heightFt' in patch ? ['areaSqFt'] : [])]);
  };
  /** Checks a field as soon as the owner leaves it. An empty one is reported only by Continue. */
  function checkField({ target: { name, value } }) {
    if (!STEPS[step].fields.includes(name) || !value?.trim()) return;
    const problem = STEPS[step].check(form, files)[name];
    if (problem) setErrors((old) => ({ ...old, [name]: problem }));
  }
  async function pick(slot, file) {
    const ready = slot === 'video' ? file : await shrinkPhoto(file);
    const problem = fileProblem(slot, ready);
    // A file that cannot be used is not kept, so a wrong optional video never blocks the form.
    if (problem) { setErrors((old) => ({ ...old, [slot]: problem })); return; }
    setFiles((f) => ({ ...f, [slot]: ready }));
    forget([slot]);
  }

  function back() {
    setFailure('');
    if (step > 0) setStep(step - 1);
    else onExit();
  }

  async function submit() {
    const { lat, lng, ...details } = form;
    const data = new FormData();
    data.append('data', JSON.stringify({ ...details, location: { lat, lng } }));
    for (const [slot, file] of Object.entries(files)) data.append(slot, file);
    setFailure('');
    setProgress(0);
    try {
      const created = await upload('/owner/walls', data, setProgress);
      clearDraft(owner.id);
      refresh();
      onDone(created);
    } catch (err) {
      const fields = Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k.replace('location.', ''), v]));
      const wrong = STEPS.findIndex((s) => s.fields.some((f) => fields[f]));
      if (wrong >= 0) { setStep(wrong); refuse(fields); }
      setFailure(err.message);
      setProgress(null);
    }
  }

  function next(e) {
    e.preventDefault();
    if (sending) return;
    setFailure('');
    const found = STEPS[step].check(form, files);
    if (Object.keys(found).length) { refuse(found); return; }
    setErrors({});
    if (step < STEPS.length - 1) setStep(step + 1);
    else submit();
  }

  const { View } = STEPS[step];
  const last = step === STEPS.length - 1;
  return (
    <form noValidate onSubmit={next} className={`flex flex-col ${className}`}>
      {header(sending ? () => {} : back)}
      <Progress step={step} />
      <div ref={body} onBlur={checkField} className="flex-1 space-y-4 px-4 py-5"><View form={form} files={files} errors={errors} set={set} pick={pick} /></div>
      <div className="sticky bottom-0 z-20 border-t border-cream-line bg-cream-card px-4 pt-3 shadow-bar pb-[max(12px,env(safe-area-inset-bottom))]">
        {failure && <p role="alert" className="mb-2 text-center text-xs font-medium text-[#A3161A]">{failure}</p>}
        <Button type="submit" className="w-full" loading={sending}>{sending ? `Uploading ${progress}%` : last ? 'Submit Wall Registration' : 'Continue'}</Button>
      </div>
    </form>
  );
}
