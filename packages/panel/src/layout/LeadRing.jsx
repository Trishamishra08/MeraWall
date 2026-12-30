import { useEffect, useState } from 'react';
import { BellRing, VolumeX } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { WALL_TYPES } from '@merawall/shared';
import { announceUpdate, api, send, useAction } from '@merawall/client';
import { Button } from '@merawall/ui';
import ring from '../assets/new-lead.mp3';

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

/** Rings while `on`. Returns true when the browser holds the sound back until the person clicks. */
function useRing(on) {
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const audio = new Audio(ring);
    // The browser repeats it by itself, because timers slow down in a hidden tab.
    audio.loop = true;
    let over = false;
    const show = (value) => { if (!over) setBlocked(value); };
    const play = () => { if (audio.paused) audio.play().then(() => show(false), (error) => show(error.name === 'NotAllowedError')); };
    play();
    window.addEventListener('pointerup', play);
    window.addEventListener('keydown', play);
    return () => {
      over = true;
      window.removeEventListener('pointerup', play);
      window.removeEventListener('keydown', play);
      audio.pause();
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
