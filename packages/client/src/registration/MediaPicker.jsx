import { useEffect, useState } from 'react';
import { Camera, CheckCircle2, Video } from 'lucide-react';

function usePreview(file) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) { setUrl(null); return undefined; }
    const next = URL.createObjectURL(file);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [file]);
  return url;
}

export function MediaPicker({ label, hint, kind = 'photo', file, error, onPick }) {
  const preview = usePreview(file);
  const Icon = kind === 'photo' ? Camera : Video;
  return (
    <div>
      <label className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed bg-white p-3 focus-within:ring-2 focus-within:ring-brand ${error ? 'border-[#A3161A]' : 'border-sand'}`}>
        <input
          type="file"
          accept={kind === 'photo' ? 'image/*' : 'video/mp4,video/quicktime,video/webm'}
          className="sr-only"
          aria-invalid={Boolean(error)}
          onChange={(e) => { const picked = e.target.files[0]; e.target.value = ''; if (picked) onPick(picked); }}
        />
        <span className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-tint text-brand">
          {preview && kind === 'photo' ? <img src={preview} alt="" className="size-full object-cover" /> : <Icon size={24} aria-hidden="true" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold">{label}</span>
          <span className="block text-[10px] text-ink-soft">{file ? 'Tap to change' : hint}</span>
        </span>
        {file && <CheckCircle2 size={20} className="text-[#3F8A1C]" aria-label="Added" />}
      </label>
      {error && <p className="mt-1 text-[10px] font-medium text-[#A3161A]">{error}</p>}
    </div>
  );
}
