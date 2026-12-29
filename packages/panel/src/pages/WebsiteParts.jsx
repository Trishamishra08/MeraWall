import { FONTS, FONT_PLACES, PICTURES, TEXTS } from '@merawall/shared';
import { loadFont } from '@merawall/client';
import { TextInput } from '@merawall/ui';
import { Panel, PictureCard, Select } from '../ui/parts.jsx';

/** Forms for all fixed texts of one place of TEXTS. */
export function TextFields({ place, texts, errors, onChange }) {
  return (
    <div className="space-y-3">
      <p className="text-xs text-ink-soft">Clear a field and save to get the original text back. Words like {'{name}'} are filled in automatically.</p>
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {Object.entries(TEXTS[place]).map(([group, fields]) => (
          <Panel key={group} title={group}>
            <div className="space-y-3">
              {Object.entries(fields).map(([key, [label, original, max]]) => (
                <TextInput key={key} label={label} placeholder={original} maxLength={max} {...(max > 100 && { multiline: true, rows: 2 })} value={texts[key]} error={errors[`texts.${key}`]} onChange={(e) => onChange(key, e.target.value)} />
              ))}
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

/** Cards for all pictures of one place of PICTURES. `children`: cards to show first. */
export function PictureFields({ place, pictures, builtIn, errors, onChange, children }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {children}
      {Object.entries(PICTURES[place]).map(([key, [title, text]]) => <PictureCard key={key} title={title} text={text} value={pictures[key]} builtIn={builtIn[key]} error={errors[`pictures.${key}`]} onChange={(value) => onChange(key, value)} />)}
    </ul>
  );
}

/** The original heading fonts; texts are in Poppins everywhere. */
const ORIGINAL = { website: 'poppins', ownerApp: 'playfair', advertiserApp: 'poppins' };
const FONT_OPTIONS = Object.entries(FONTS).map(([value, label]) => ({ value, label }));

/** A heading and a text font for the website and for each app, with a preview. */
export function FontFields({ fonts, onChange }) {
  return (
    <div className="grid items-start gap-4 lg:grid-cols-3">
      {Object.entries(FONT_PLACES).map(([place, title]) => (
        <Panel key={place} title={title}>
          <div className="space-y-3">
            <Select label="Headings" all="Original" options={FONT_OPTIONS} value={fonts[place].heading} onChange={(e) => onChange(place, { ...fonts[place], heading: e.target.value })} />
            <Select label="Text" all="Original" options={FONT_OPTIONS} value={fonts[place].body} onChange={(e) => onChange(place, { ...fonts[place], body: e.target.value })} />
            <div className="rounded-xl bg-cream-deep p-3">
              <p className="text-lg font-semibold" style={{ fontFamily: loadFont(fonts[place].heading || ORIGINAL[place]) }}>Register Your Wall</p>
              <p className="text-[13px]" style={{ fontFamily: loadFont(fonts[place].body || 'poppins') }}>Turn your empty wall into earning space. अपनी दीवार से कमाएं. ₹12,500</p>
            </div>
          </div>
        </Panel>
      ))}
    </div>
  );
}
