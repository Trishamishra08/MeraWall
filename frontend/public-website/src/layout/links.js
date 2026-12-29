/** `label`: the key of its text. */
export const LINKS = [
  { to: '/', label: 'w.home.title' },
  { to: '/about', label: 'w.about.title' },
  { to: '/how-it-works', label: 'w.how.title' },
  { to: '/available-walls', label: 'w.available.title' },
  { to: '/booked-walls', label: 'w.booked.title' },
  { to: '/advertisers', label: 'w.advertisers.title' },
  { to: '/faqs', label: 'w.faqs.title' },
  { to: '/contact', label: 'w.contact.title' },
];

/** Every page starts with a photo behind the header, except the page of one wall. */
export const startsWithPhoto = (pathname) => !pathname.startsWith('/walls/');
