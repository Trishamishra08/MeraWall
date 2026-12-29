import { FlagBanner, MapPin, Megaphone, PaintRoller, Phone, SealCheck } from '@phosphor-icons/react';
import { ChevronDown } from 'lucide-react';
import { AD_MEDIUMS, WALL_TYPES } from '@merawall/shared';
import { Card, WhatsAppIcon, buttonClass } from '@merawall/ui';
import { useContent, useText } from '../content.jsx';
import { mediaUrl } from '../lib/api.js';
import { formatDate, whatsappLink } from '../lib/format.js';
import { useApi } from '../lib/useApi.js';

/**
 * Sections for the home page of an app. `Heading` is the app's own section title.
 * A section without content shows nothing. Services, news and testimonials come from the website content.
 */

const row = 'no-scrollbar flex snap-x gap-2.5 overflow-x-auto pb-1';

export const Faqs = ({ items }) => items.map((f) => (
  <Card as="details" key={f.q} className="group px-4">
    <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-3 py-3 text-[13px] font-semibold">{f.q}<ChevronDown size={18} className="shrink-0 text-brand group-open:rotate-180" aria-hidden="true" /></summary>
    <p className="pb-4 text-xs text-ink-soft">{f.a}</p>
  </Card>
));

/** `steps`: [{ icon, title, text }]. */
export const Steps = ({ steps }) => (
  <Card as="ol" className="px-3.5 py-1">
    {steps.map(({ icon: Icon, title, text }, i) => (
      <li key={title} className="relative flex gap-3 py-2.5">
        {i < steps.length - 1 && <span aria-hidden="true" className="absolute bottom-[-10px] left-[19px] top-12 w-px bg-cream-line" />}
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand"><Icon size={22} weight="duotone" aria-hidden="true" /></span>
        <div className="min-w-0"><h3 className="text-[13px] font-semibold">{i + 1}. {title}</h3><p className="text-[11px] leading-snug text-ink-soft">{text}</p></div>
      </li>
    ))}
  </Card>
);

/** Short reasons or facts: [{ icon, label, text, color }]. */
export const Highlights = ({ items }) => (
  <ul className="grid grid-cols-2 gap-2.5">
    {items.map(({ icon: Icon, label, text, color }) => (
      <Card as="li" key={label} className="p-3">
        <span className={`flex size-9 items-center justify-center rounded-full ${color}`}><Icon size={20} weight="duotone" aria-hidden="true" /></span>
        <h3 className="mt-2 text-xs font-semibold">{label}</h3>
        <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">{text}</p>
      </Card>
    ))}
  </ul>
);

// The team can edit and reorder services, so the picture follows the words.
const SERVICE_ICONS = [[/paint/i, PaintRoller], [/banner/i, FlagBanner], [/verif|check|visit/i, SealCheck]];

export function Services({ Heading }) {
  const { services = [] } = useContent();
  const t = useText();
  if (!services.length) return null;
  return (
    <section className="space-y-2.5">
      <Heading>{t('s.head.services')}</Heading>
      <ul className="space-y-2">
        {services.map(({ title, text }) => {
          const Icon = SERVICE_ICONS.find(([words]) => words.test(title))?.[1] ?? Megaphone;
          return (
            <Card as="li" key={title} className="flex items-center gap-3 p-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-tint text-brand"><Icon size={24} weight="duotone" aria-hidden="true" /></span>
              <div className="min-w-0"><h3 className="text-[13px] font-semibold">{title}</h3><p className="text-[11px] leading-snug text-ink-soft">{text}</p></div>
            </Card>
          );
        })}
      </ul>
    </section>
  );
}

/** Walls that already carry or will carry an advertisement. Only what the public may see. */
export function BookedWalls({ Heading }) {
  const { data } = useApi('/public/walls?list=booked');
  const t = useText();
  if (!data?.length) return null;
  return (
    <section className="space-y-2.5">
      <Heading>{t('s.head.booked')}</Heading>
      <ul className={row}>
        {data.slice(0, 8).map((w) => (
          <Card as="li" key={w.wallId} className="w-[156px] shrink-0 snap-start overflow-hidden">
            <img src={mediaUrl(w.photos[0]?.url)} alt={`${WALL_TYPES[w.wallType]} in ${w.city}`} loading="lazy" className="aspect-[3/2] w-full bg-cream-deep object-cover" />
            <div className="space-y-0.5 px-2.5 py-2">
              <h3 className="text-xs font-semibold">{WALL_TYPES[w.wallType]}</h3>
              <p className="flex items-center gap-1 text-[11px] text-ink-soft"><MapPin size={12} weight="fill" className="shrink-0 text-brand" aria-hidden="true" /><span className="truncate">{w.city}</span></p>
              <p className="text-[11px] text-ink-soft">{AD_MEDIUMS[w.adMedium]}</p>
            </div>
          </Card>
        ))}
      </ul>
    </section>
  );
}

export function Testimonials({ Heading }) {
  const { testimonials = [] } = useContent();
  const t = useText();
  if (!testimonials.length) return null;
  return (
    <section className="space-y-2.5">
      <Heading>{t('s.head.testimonials')}</Heading>
      <ul className={row}>
        {testimonials.slice(0, 6).map((t) => (
          <Card as="li" key={t.name + t.text} className="w-[250px] shrink-0 snap-start p-3.5"><blockquote className="text-xs">{t.text}</blockquote><p className="mt-2 text-xs font-semibold text-brand-dark">{t.name}{t.place && <span className="font-normal text-ink-soft">, {t.place}</span>}</p></Card>
        ))}
      </ul>
    </section>
  );
}

export function News({ Heading }) {
  const { posts = [] } = useContent();
  const t = useText();
  if (!posts.length) return null;
  return (
    <section className="space-y-2.5">
      <Heading>{t('s.head.news')}</Heading>
      {[...posts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3).map((p) => (
        <Card as="details" key={p.id} className="group px-4 py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3"><span><span className="block text-[13px] font-semibold">{p.title}</span><span className="text-[11px] text-brand">{formatDate(p.date)}</span></span><ChevronDown size={18} className="shrink-0 text-brand group-open:rotate-180" aria-hidden="true" /></summary>
          <p className="mt-2 whitespace-pre-line text-xs text-ink-soft">{p.text}</p>
        </Card>
      ))}
    </section>
  );
}

/** The first questions, then WhatsApp and call. `link`: to all questions. `text`: the key of its text. */
export function Help({ Heading, link, text }) {
  const { faqs, support } = useContent();
  const t = useText();
  return (
    <>
      {faqs.length > 0 && <section className="space-y-2.5"><Heading>{t('s.head.faqs')}</Heading><Faqs items={faqs.slice(0, 3)} />{link}</section>}
      <section className="rounded-2xl bg-brand-dark p-4 text-center text-white">
        <h2 className="text-[15px] font-semibold">{t('s.head.help')}</h2>
        <p className="mb-3 mt-0.5 text-[11px] text-white/85">{t(text)}</p>
        <div className="grid grid-cols-2 gap-2.5">
          <a href={whatsappLink(support.whatsapp, 'Hello Mera Wall, I need help.')} target="_blank" rel="noreferrer" className={buttonClass('outline', 'border-white')}><WhatsAppIcon size={18} />WhatsApp</a>
          <a href={`tel:+91${support.phone}`} className={buttonClass('outline', 'border-white')}><Phone size={18} weight="duotone" aria-hidden="true" />Call Us</a>
        </div>
      </section>
    </>
  );
}
