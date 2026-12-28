/** Default app content, until the CMS stores it. Used by the API and by the app before it loads. */
export const HOW_IT_WORKS = [
  { title: 'Register your wall', text: 'Add wall details, photos, location and the rent you expect. You get a Lead ID.' },
  { title: 'We contact and visit you', text: 'Our team calls you, then a field executive visits the wall.' },
  { title: 'We verify', text: 'Photos, location and ownership are checked before approval.' },
  { title: 'Sign the agreement', text: 'After the agreement, your wall is listed for advertisers.' },
  { title: 'Get booked and earn', text: 'You are told when your wall is booked, the ad is posted and payment is due.' },
];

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

/** Everything the CMS can change. */
export const WEBSITE_CONTENT = {
  banner: { line1: 'Turn Your', line2: 'Empty Wall into', highlight: 'Advertising Space', button: 'Register Your Wall', image: '' },
  logo: '',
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

const shared = (c) => ({ ticker: c.ticker, support: c.support, logo: c.logo, cities: c.cities, services: c.services, testimonials: c.testimonials, posts: c.posts });
/** The Owner App shows part of the same content, so one edit reaches both. */
export const toOwnerAppContent = (c) => ({ ...shared(c), faqs: c.ownerFaqs, banner: c.banner });
export const toAdvertiserAppContent = (c) => ({ ...shared(c), faqs: c.advertiserFaqs });
