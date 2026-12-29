import { useState } from 'react';
import { ExternalLink, Plus, Trash2 } from 'lucide-react';
import { TEXTS, PICTURES, contentSchema, fieldErrors } from '@merawall/shared';
import { ADVERTISER_PICTURES, OWNER_PICTURES, SHARED_PICTURES, SITE_PICTURES, links, send, useAction, useApi } from '@merawall/client';
import { Button, TextInput, buttonClass } from '@merawall/ui';
import { Check, Loaded, Page, Panel, PhotoInput, PictureCard, Problem } from '../ui/parts.jsx';
import { FontFields, PictureFields, TextFields } from './WebsiteParts.jsx';

const SECTIONS = [['home', 'Home and logo'], ['website', 'Website texts'], ['pictures', 'Website pictures'], ['ownerApp', 'Owner App'], ['advertiserApp', 'Advertiser App'], ['shared', 'Both apps'], ['fonts', 'Fonts'], ['policies', 'Policies'], ['contact', 'Contact'], ['about', 'About and services'], ['faqs', 'FAQs'], ['testimonials', 'Testimonials'], ['posts', 'News and blog'], ['cities', 'Cities']];
/** Which section holds a field, so a problem opens the right one. */
const SECTION_OF = { banner: 'home', logo: 'home', fonts: 'fonts', policies: 'policies', ticker: 'home', support: 'contact', about: 'about', services: 'about', ownerFaqs: 'faqs', advertiserFaqs: 'faqs', testimonials: 'testimonials', posts: 'posts', cities: 'cities' };
const BUILT_IN = { ownerApp: OWNER_PICTURES, advertiserApp: ADVERTISER_PICTURES, shared: SHARED_PICTURES };
function sectionOf(problem) {
  const [part, ...rest] = problem.split('.');
  const key = rest.join('.');
  if (part === 'texts') return Object.keys(TEXTS).find((place) => Object.values(TEXTS[place]).some((group) => key in group));
  if (part === 'pictures') return key in PICTURES.website ? 'pictures' : Object.keys(PICTURES).find((place) => key in PICTURES[place]);
  return SECTION_OF[part];
}
const today = () => new Date().toLocaleDateString('en-CA');
const newId = () => `p${Date.now().toString(36)}`;

/** Add, change and remove items. `fields`: [key, label, { multiline }]. */
function ListEditor({ title, items, fields, blank, name, errors, onChange, extra }) {
  const change = (i, patch) => onChange(items.map((x, n) => (n === i ? { ...x, ...patch } : x)));
  return (
    <Panel title={title} action={<Button variant="outline" className="!min-h-8" onClick={() => onChange([...items, blank()])}><Plus size={14} aria-hidden="true" />Add</Button>}>
      {items.length === 0 && <p className="text-xs text-ink-soft">Nothing added. This part stays hidden.</p>}
      <ul className="space-y-3">
        {items.map((item, i) => (
          <li key={item.id ?? i} className="space-y-2.5 rounded-xl bg-cream-deep p-3">
            {fields.map(([key, label, options]) => <TextInput key={key} label={label} {...options} value={item[key]} error={errors[`${name}.${i}.${key}`]} onChange={(e) => change(i, { [key]: e.target.value })} />)}
            <div className="flex items-center justify-between">{extra ? extra(item, (patch) => change(i, patch)) : <span />}<Button variant="ghost" className="!min-h-8 text-xs" onClick={() => onChange(items.filter((_, n) => n !== i))}><Trash2 size={13} aria-hidden="true" />Remove</Button></div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Editor({ initial }) {
  const [c, setC] = useState(initial);
  const [section, setSection] = useState('home');
  const [errors, setErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const { busy, error, run } = useAction();
  const set = (patch) => { setSaved(false); setC((old) => ({ ...old, ...patch })); };
  /** Pictures take a moment to prepare, so each is added to the newest state, never to the one at the time of the click. */
  const setIn = (group, key, value) => { setSaved(false); setC((old) => ({ ...old, [group]: { ...old[group], [key]: value } })); };
  const lines = (value) => value.split('\n').map((s) => s.trim()).filter(Boolean);
  const [text, setText] = useState({ ticker: c.ticker.join('\n'), paragraphs: c.about.paragraphs.join('\n\n'), cities: c.cities.join('\n') });
  const typed = (key, apply) => (e) => { setText({ ...text, [key]: e.target.value }); apply(e.target.value); };
  const nested = (group, key, label, options) => <TextInput label={label} {...options} value={c[group][key]} error={errors[`${group}.${key}`]} onChange={(e) => set({ [group]: { ...c[group], [key]: e.target.value } })} />;
  const list = (name) => ({ name, items: c[name], errors, onChange: (items) => set({ [name]: items }) });
  const firstOf = (prefix) => Object.entries(errors).find(([k]) => k.startsWith(prefix))?.[1];

  async function save() {
    const checked = contentSchema.safeParse(c);
    const found = checked.success ? {} : fieldErrors(checked.error);
    setErrors(found);
    if (!checked.success) { setSection(sectionOf(Object.keys(found)[0])); return; }
    const next = await run(() => send('/content', checked.data, 'PUT'));
    if (next) { setC(next); setSaved(true); }
  }

  return (
    <div className="space-y-4">
      <div role="group" aria-label="Section" className="flex flex-wrap gap-2">{SECTIONS.map(([key, label]) => <Button key={key} variant={section === key ? 'primary' : 'outline'} aria-pressed={section === key} onClick={() => setSection(key)}>{label}</Button>)}</div>
      {section === 'home' && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          <Panel title="Home banner"><div className="space-y-3">{nested('banner', 'line1', 'First line')}{nested('banner', 'line2', 'Second line')}{nested('banner', 'highlight', 'Highlighted line')}{nested('banner', 'button', 'Button text')}
            <PhotoInput label="Banner picture (wide, 2:1). Empty = the Mera Wall picture. Shown on the website and in the Owner App" maxSide={1920} photos={c.banner.image ? [c.banner.image] : []} onChange={([image = '']) => setIn('banner', 'image', image)} /></div></Panel>
          <div className="space-y-4"><Panel title="Logo"><PhotoInput label="Empty = the Mera Wall logo" photos={c.logo ? [c.logo] : []} onChange={([logo = '']) => set({ logo })} /></Panel>
            <Panel title="Announcement bar"><TextInput label="One message per line, up to 5" multiline rows={4} value={text.ticker} error={firstOf('ticker')} onChange={typed('ticker', (v) => set({ ticker: lines(v) }))} /></Panel></div>
        </div>
      )}
      {section === 'pictures' && (
        <div className="space-y-3">
          <p className="text-xs text-ink-soft">Large photos of the website. Use wide pictures, best 1920 x 1080 or larger. The words are on the left, so keep the main subject in the middle or on the right.</p>
          <PictureFields place="website" pictures={c.pictures} builtIn={SITE_PICTURES} errors={errors} onChange={(key, value) => setIn('pictures', key, value)}>
            <PictureCard title="Home banner" text="First slide of the home page, and the Owner App" value={c.banner.image} builtIn={SITE_PICTURES.banner} error={errors['banner.image']} onChange={(image) => setIn('banner', 'image', image)} />
          </PictureFields>
        </div>
      )}
      {section === 'website' && <TextFields place="website" texts={c.texts} errors={errors} onChange={(key, value) => setIn('texts', key, value)} />}
      {section in BUILT_IN && (
        <div className="space-y-4">
          <h2 className="font-heading text-base font-semibold">Pictures</h2>
          <PictureFields place={section} pictures={c.pictures} builtIn={BUILT_IN[section]} errors={errors} onChange={(key, value) => setIn('pictures', key, value)} />
          <h2 className="font-heading text-base font-semibold">Texts</h2>
          <TextFields place={section} texts={c.texts} errors={errors} onChange={(key, value) => setIn('texts', key, value)} />
        </div>
      )}
      {section === 'fonts' && <FontFields fonts={c.fonts} onChange={(place, value) => setIn('fonts', place, value)} />}
      {section === 'policies' && (
        <div className="space-y-3">
          <p className="text-xs text-ink-soft">The three policies here are drafts. Read them, and have a lawyer check them, before you switch them on. A policy that is on is linked at the bottom of the website and in both apps.</p>
          <ListEditor title="Policies" {...list('policies')} fields={[['title', 'Title'], ['updated', 'Last updated', { type: 'date' }], ['text', 'Text', { multiline: true, rows: 12 }]]} blank={() => ({ id: newId(), title: '', text: '', updated: today(), published: false })} extra={(item, change) => <Check label="Show on the website and in the apps" checked={item.published} onChange={(published) => change({ published })} />} />
        </div>
      )}
      {section === 'contact' && <Panel title="Contact numbers" className="max-w-xl"><div className="space-y-3">{nested('support', 'phone', 'Phone number', { prefix: '+91', maxLength: 10 })}{nested('support', 'whatsapp', 'WhatsApp number', { prefix: '+91', maxLength: 10, hint: 'Used on the website and in both apps' })}</div></Panel>}
      {section === 'about' && <div className="grid items-start gap-4 lg:grid-cols-2"><Panel title="About Us"><div className="space-y-3">{nested('about', 'intro', 'Introduction', { multiline: true, rows: 3 })}<TextInput label="Paragraphs (leave an empty line between them)" multiline rows={9} value={text.paragraphs} error={firstOf('about.paragraphs')} onChange={typed('paragraphs', (v) => set({ about: { ...c.about, paragraphs: v.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean) } }))} /></div></Panel>
        <ListEditor title="Services" {...list('services')} fields={[['title', 'Title'], ['text', 'Text', { multiline: true, rows: 2 }]]} blank={() => ({ title: '', text: '' })} /></div>}
      {section === 'faqs' && <div className="grid items-start gap-4 lg:grid-cols-2">{[['ownerFaqs', 'For wall owners'], ['advertiserFaqs', 'For advertisers']].map(([key, title]) => <ListEditor key={key} title={title} {...list(key)} fields={[['q', 'Question'], ['a', 'Answer', { multiline: true, rows: 2 }]]} blank={() => ({ q: '', a: '' })} />)}</div>}
      {section === 'testimonials' && <ListEditor title="Testimonials" {...list('testimonials')} fields={[['name', 'Name'], ['place', 'City or company (optional)'], ['text', 'What they said', { multiline: true, rows: 2 }]]} blank={() => ({ name: '', place: '', text: '' })} />}
      {section === 'posts' && <ListEditor title="News and blog posts" {...list('posts')} fields={[['title', 'Title'], ['date', 'Date', { type: 'date' }], ['text', 'Text', { multiline: true, rows: 5 }]]} blank={() => ({ id: newId(), title: '', text: '', date: today(), popup: false })} extra={(item, change) => <Check label="Show as a pop-up on the website" checked={item.popup} onChange={(popup) => change({ popup })} />} />}
      {section === 'cities' && <Panel title="Cities" className="max-w-xl"><TextInput label="One city per line. Suggested in the registration form" multiline rows={10} value={text.cities} error={firstOf('cities')} onChange={typed('cities', (v) => set({ cities: lines(v) }))} /></Panel>}
      <div className="sticky bottom-0 -mx-3 flex items-center gap-3 border-t border-cream-line bg-white p-3 md:-mx-6 md:px-6">
        <Button loading={busy} onClick={save}>Save and publish</Button>
        <p role="status" className="text-xs font-medium text-[#2C5A12]">{saved && 'Published'}</p>
        <Problem>{error || (Object.keys(errors).length > 0 && 'Please check the highlighted details')}</Problem>
      </div>
    </div>
  );
}

export function WebsitePage() {
  const content = useApi('~/content');
  return <Page title="Website and Apps" text="Everything visitors see on the website, in the Owner App and in the Advertiser App." action={<a href={links.website()} target="_blank" rel="noreferrer" className={buttonClass('outline')}>Open website<ExternalLink size={14} aria-hidden="true" /></a>}><Loaded from={content}>{(d) => <Editor initial={d} />}</Loaded></Page>;
}
