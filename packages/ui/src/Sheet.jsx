import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** A panel that slides up from the bottom of the phone. Show it by rendering it; `onClose` should stop rendering it. */
export function Sheet({ title, onClose, children }) {
  const dialog = useRef(null);
  // The native dialog handles focus and Escape.
  useEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="mx-auto mb-0 mt-auto max-h-[85dvh] w-full max-w-[480px] overflow-y-auto rounded-t-3xl bg-cream p-0 text-ink backdrop:bg-black/50"
    >
      <div className="px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 flex size-9 items-center justify-center rounded-full"><X size={20} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
