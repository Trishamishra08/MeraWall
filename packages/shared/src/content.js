/** What the website and both apps show until the admin changes it. */
import { DEFAULT_POLICIES, DEFAULT_TEXTS, FONT_PLACES, PICTURE_KEYS } from './texts.js';

export const OWNER_APP_CONTENT = {
  ticker: ['Earn from Your Wall Space', 'Register Today', 'Verified Advertisers'],
  support: { phone: '9461245474', whatsapp: '9461245474' },
  faqs: [
    { q: 'How do I register my wall?', a: 'Tap Add Wall, fill in the wall details, add three photos and your location, then submit. You get a Lead ID straight away.' },
    { q: 'What happens after I submit?', a: 'Our team contacts you, visits the wall and verifies the photos, location and ownership. You can follow each step in My Walls.' },
    { q: 'When does my wall go live for advertisers?', a: 'After approval and once the agreement with you is completed.' },
    { q: 'Can I register more than one wall?', a: 'Yes. Register each wall separately, so each one has its own Lead ID.' },
    { q: 'Is the rent I enter final?', a: 'No. It is the rent you expect. The final rent is written in the agreement.' },
  ],
};

/** Everything the CMS can change. A picture that is '' shows the built-in one. */
export const WEBSITE_CONTENT = {
  banner: { line1: 'Turn Your', line2: 'Empty Wall into', highlight: 'Advertising Space', button: 'Register Your Wall', image: '' },
  logo: '',
  pictures: Object.fromEntries(PICTURE_KEYS.map((key) => [key, ''])),
  texts: DEFAULT_TEXTS,
  fonts: Object.fromEntries(Object.keys(FONT_PLACES).map((place) => [place, { heading: '', body: '' }])),
  policies: DEFAULT_POLICIES,
  testimonials: [],
  posts: [],
  cities: ['Jaipur', 'Udaipur', 'Kota', 'Ajmer', 'Indore'],
  ticker: OWNER_APP_CONTENT.ticker,
  support: OWNER_APP_CONTENT.support,
  about: {
    intro: 'Mera Wall is an outdoor wall advertising marketplace. We connect people who have an empty wall with businesses that want to be seen.',
    paragraphs: [
      'Many houses, shops and buildings have a wall facing a busy road, and it earns nothing. At the same time, local and national brands look for good places to advertise.',
      'We bring the two together. Owners register their wall. Our team visits, checks the photos, location and ownership, and completes an agreement. Only then is the wall offered to advertisers.',
    ],
  },
  services: [
    { title: 'Wall Painting Ads', text: 'Your advertisement painted directly on the wall.' },
    { title: 'Banner Ads', text: 'Printed banners fixed on walls that suit them.' },
    { title: 'Wall Verification', text: 'A site visit and ownership check before any wall is listed.' },
  ],
  ownerFaqs: OWNER_APP_CONTENT.faqs.map((f, i) => (i === 0 ? { ...f, a: f.a.replace('Tap Add Wall', 'Open Register Your Wall, confirm your mobile number') } : f)),
  advertiserFaqs: [
    { q: 'How do I book a wall?', a: 'Choose a wall and send your dates in the Advertiser App. We send you the price, and the wall is reserved when you accept it. You can also send an enquiry and we will call you.' },
    { q: 'Why is the price not shown?', a: 'It depends on the wall, the type of advertisement and how long you need it. Our team shares it when you enquire.' },
    { q: 'Are the walls checked?', a: 'Yes. A wall is listed only after our team has verified it and completed the agreement with its owner.' },
    { q: 'Can I choose painting or a banner?', a: 'Each wall shows what it is suitable for. Some walls suit both.' },
  ],
};

/** Only what a place needs, and nothing that is still hidden. */
const only = (group, keep) => Object.fromEntries(Object.entries(group).filter(([key]) => keep(key)));
const published = (c) => c.policies.filter((p) => p.published);
const shared = (c, letter, pictures) => ({
  ticker: c.ticker, support: c.support, logo: c.logo, cities: c.cities, services: c.services, testimonials: c.testimonials, posts: c.posts,
  texts: only(c.texts, (key) => key.startsWith(`${letter}.`) || key.startsWith('s.')), pictures: only(c.pictures, (key) => key === 'login' || pictures.test(key)),
  policies: published(c).map(({ id, title }) => ({ id, title })),
});
export const toWebsiteContent = (c) => ({ ...c, policies: published(c), fonts: c.fonts.website, texts: only(c.texts, (key) => /^[ws]\./.test(key)), pictures: only(c.pictures, (key) => !/^(owner|adv[LS]|login)/.test(key)) });
/** The Owner App shows part of the same content, so one edit reaches both. */
export const toOwnerAppContent = (c) => ({ ...shared(c, 'o', /^owner/), faqs: c.ownerFaqs, banner: c.banner, fonts: c.fonts.ownerApp });
export const toAdvertiserAppContent = (c) => ({ ...shared(c, 'a', /^adv[LS]/), faqs: c.advertiserFaqs, fonts: c.fonts.advertiserApp });
