import { useEffect, useState } from 'react';
import { BellRing, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WALL_TYPES } from '@merawall/shared';
import { announceUpdate, api, send, useAction } from '@merawall/client';
import { Button } from '@merawall/ui';

const CHECK_MS = 10_000;

/** New leads nobody has accepted. Also checked in a hidden tab: the ring is there to call people back. */
function useIncoming() {
  const [leads, setLeads] = useState([]);
  useEffect(() => {
    let latest = 0;
    const check = async () => {
      const mine = (latest += 1);
      const list = await api('~/leads/incoming').catch(() => null);
      // A late answer from before an Accept must not start the ring again.
      if (list && mine === latest) setLeads(list);
    };
    check();
    const timer = setInterval(check, CHECK_MS);
    window.addEventListener('merawall:updated', check);
    document.addEventListener('visibilitychange', check);
    return () => { latest = -1; clearInterval(timer); window.removeEventListener('merawall:updated', check); document.removeEventListener('visibilitychange', check); };
  }, []);
  return leads;
}

/** Three seconds of a telephone bell: two rings, then a pause. */
function bell(ctx) {
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, rate * 3, rate);
  const out = buffer.getChannelData(0);
  for (const start of [0, 0.6]) {
    for (let i = 0; i < rate * 0.4; i += 1) {
      const t = i / rate;
      const edge = Math.min(1, t / 0.01, (0.4 - t) / 0.03); // No clicks at either end.
      const strike = 0.65 + 0.35 * Math.sin(2 * Math.PI * 20 * t);
      out[Math.floor(start * rate) + i] = 0.3 * edge * strike * (Math.sin(2 * Math.PI * 880 * t) + Math.sin(2 * Math.PI * 1100 * t));
    }
  }
  return buffer;
}

/** Rings while `on`. Returns true when the browser holds the sound back until the person clicks. */
function useRing(on) {
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const ctx = new AudioContext();
    const source = ctx.createBufferSource();
    source.buffer = bell(ctx);
    // The browser repeats it by itself, because timers slow down in a hidden tab.
    source.loop = true;
    source.connect(ctx.destination);
    source.start();
    const show = () => setBlocked(ctx.state !== 'running');
    const unlock = () => { ctx.resume().catch(() => {}); };
    ctx.addEventListener('statechange', show);
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);
    // Starting takes a moment even when allowed.
    const timer = setTimeout(show, 500);
    return () => {
      clearTimeout(timer);
      ctx.removeEventListener('statechange', show);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      ctx.close();
      setBlocked(false);
    };
  }, [on]);
  return blocked;
}

function Incoming({ lead }) {
  const navigate = useNavigate();
  const { busy, error, run } = useAction();
  const open = () => navigate(`/leads/${lead.leadId}`);
  async function accept() {
    const done = await run(() => send(`/leads/${lead.leadId}/accept`));
    announceUpdate();
    if (done) open();
  }
  return (
    <>
      <p className="mt-2 text-sm font-semibold">{lead.leadId}, {lead.owner}</p>
      <p className="text-xs text-ink-soft">{WALL_TYPES[lead.wallType]}, {lead.size.lengthFt} × {lead.size.heightFt} ft, {lead.city}</p>
      {error && <p role="alert" className="mt-2 text-xs font-medium text-[#A3161A]">{error}</p>}
      <div className="mt-3 flex gap-2">
        <Button className="flex-1" loading={busy} onClick={accept}>Accept</Button>
        <Button variant="outline" onClick={open}>View</Button>
      </div>
    </>
  );
}

/** Rings on every page until each new lead is accepted, here or by a colleague. */
export function LeadRing() {
  const leads = useIncoming();
  const blocked = useRing(leads.length > 0);
  if (!leads.length) return null;
  return (
    <section role="alert" aria-label="New lead" className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border-2 border-brand bg-white p-4 shadow-[0_10px_30px_-6px_rgba(117,27,37,0.5)] sm:left-auto sm:w-[340px]">
      <p className="flex items-center gap-2 text-[13px] font-semibold text-brand-dark">
        <span className="flex size-8 items-center justify-center rounded-full bg-brand text-white motion-safe:animate-pulse"><BellRing size={16} aria-hidden="true" /></span>
        {leads.length === 1 ? 'New wall lead' : `${leads.length} new wall leads`}
      </p>
      <Incoming key={leads[0].leadId} lead={leads[0]} />
      {blocked && <p className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#6B4300]"><VolumeX size={14} aria-hidden="true" />Click anywhere to turn on the ring</p>}
    </section>
  );
}
