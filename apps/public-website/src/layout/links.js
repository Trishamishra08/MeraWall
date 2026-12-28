export const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/available-walls', label: 'Available Walls' },
  { to: '/booked-walls', label: 'Booked Walls' },
  { to: '/advertisers', label: 'For Advertisers' },
  { to: '/faqs', label: 'FAQs' },
  { to: '/contact', label: 'Contact Us' },
];

/** Every page starts with a photo behind the header, except the page of one wall. */
export const startsWithPhoto = (pathname) => !pathname.startsWith('/walls/');
