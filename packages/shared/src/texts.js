/**
 * Every fixed text of the website and the two apps that the admin may change: { place: { group: { key: [label, original text, longest] } } }.
 * A page reads one with `useText()`; the panel builds its forms from this list. An empty field shows the original text again.
 * {name}, {count} and {city} are filled in by the page.
 */
const LINE = 60;
const TEXT = 300;
const numbered = (prefix, name, items, max = TEXT) => Object.fromEntries(items.flatMap(([title, text], i) => [
  [`${prefix}${i + 1}.title`, [`${name} ${i + 1}: title`, title, LINE]], [`${prefix}${i + 1}.text`, [`${name} ${i + 1}: text`, text, max]],
]));
const slide = (key, name, [label, line1, line2, text, button]) => ({
  [`${key}.label`]: [`${name}: small line above`, label, 40], [`${key}.line1`]: [`${name}: first line`, line1, 30], [`${key}.line2`]: [`${name}: second line`, line2, 30],
  [`${key}.text`]: [`${name}: text`, text, 200], [`${key}.button`]: [`${name}: button`, button, 30],
});
const page = (key, name, title, text) => ({ [`w.${key}.title`]: [`${name}: menu and title`, title, 40], ...(text && { [`w.${key}.text`]: [`${name}: line under the title`, text, 200] }) });

export const TEXTS = Object.freeze({
  website: {
    'Home page slider': {
      'w.slide1.label': ['First slide: small line above', 'For Wall Owners', 40],
      'w.slide1.text': ['First slide: text', 'Register your house, shop or building wall and earn rent from advertising.', 200],
      ...slide('w.slide2', 'Second slide', ['Step by Step', 'We Verify', 'Every Wall', 'Our team visits, checks the photos, location and ownership, and completes an agreement with the owner.', 'How It Works']),
      ...slide('w.slide3', 'Third slide', ['Ready to Book', 'Available', 'Walls', 'Verified walls that are ready for your advertisement. Choose one and send an enquiry.', 'See Available Walls']),
      ...slide('w.slide4', 'Fourth slide', ['Already Taken', 'Booked', 'Walls', 'Walls that already carry, or will soon carry, an advertisement.', 'See Booked Walls']),
      ...slide('w.slide5', 'Fifth slide', ['For Brands', 'Put Your Brand', 'on the Road', 'Verified walls where your customers pass every day. Tell us what you need.', 'For Advertisers']),
    },
    'Home page': {
      'w.feature1': ['Strip under the slider 1', 'Verified Walls', 30], 'w.feature2': ['Strip under the slider 2', 'Track Every Step', 30],
      'w.feature3': ['Strip under the slider 3', 'Local Opportunities', 30], 'w.feature4': ['Strip under the slider 4', 'WhatsApp Support', 30],
      'w.owners.title': ['Card for owners: title', 'I have a wall', LINE], 'w.owners.text': ['Card for owners: text', 'Register your house, shop or building wall and earn rent from advertising.', TEXT], 'w.owners.button': ['Card for owners: link', 'Register Your Wall', 30],
      'w.brands.title': ['Card for advertisers: title', 'I want to advertise', LINE], 'w.brands.text': ['Card for advertisers: text', 'Find verified walls in the city you want and ask for a price.', TEXT], 'w.brands.button': ['Card for advertisers: link', 'See Available Walls', 30],
      'w.home.testimonials': ['Heading of testimonials', 'What People Say', LINE], 'w.home.news': ['Heading of news', 'Latest News', LINE], 'w.home.faqs': ['Heading of questions', 'Common Questions', LINE],
      'w.closing.title': ['Bottom: title', 'Is your wall empty?', LINE], 'w.closing.text': ['Bottom: text', 'Register it and follow every step from your phone.', TEXT], 'w.closing.button': ['Bottom: button', 'Register Your Wall', 30],
    },
    'Menu and page titles': {
      'w.home.title': ['Home: menu', 'Home', 40],
      ...page('about', 'About Us', 'About Us'),
      ...page('how', 'How It Works', 'How It Works', 'From an empty wall to monthly earnings, step by step.'),
      ...page('available', 'Available Walls', 'Available Walls', 'Verified walls that are ready for your advertisement. Choose one and send an enquiry.'),
      ...page('booked', 'Booked Walls', 'Booked Walls', 'Walls that already carry, or will soon carry, an advertisement.'),
      ...page('advertisers', 'For Advertisers', 'For Advertisers', 'Put your brand on verified walls where your customers pass every day.'),
      ...page('faqs', 'FAQs', 'FAQs', 'Answers for wall owners and advertisers.'),
      ...page('contact', 'Contact Us', 'Contact Us', 'Questions about a wall, a request or an advertisement? We are happy to help.'),
      ...page('news', 'News', 'News', 'Updates from Mera Wall.'),
      ...page('register', 'Register', 'Register Your Wall', 'Tell us about your wall, add photos and its location. You get a Lead ID straight away.'),
      'w.menu.login': ['Menu: owner login', 'Owner Login', 30], 'w.menu.register': ['Menu: button', 'Register Wall', 30],
    },
    'Other pages': {
      'w.about.services': ['About Us: heading of services', 'Our Services', LINE],
      'w.how.owners': ['How It Works: heading for owners', 'For Wall Owners', LINE], 'w.how.advertisers': ['How It Works: heading for advertisers', 'For Advertisers', LINE],
      ...numbered('w.advStep', 'Step for advertisers', [['Choose a wall', 'Look through verified walls by city, type and size.'], ['Send an enquiry', 'Tell us about your advertisement. Our team calls you with the price and dates.'], ['Go live', 'Once the wall is booked, your banner or painting goes up.']]),
      ...numbered('w.reason', 'For Advertisers: reason', [['Verified walls', 'Photos, location and ownership are checked before a wall is listed.'], ['Local reach', 'Walls on main roads, highways and markets, city by city.'], ['Banner or painting', 'Pick the kind of advertisement that suits your brand.']]),
      'w.advertisers.form': ['For Advertisers: title of the form', 'Tell us what you need', LINE], 'w.contact.form': ['Contact Us: title of the form', 'Send a message', LINE],
      'w.available.help': ['Available Walls: line at the bottom', 'Cannot find the right wall?', LINE],
      'w.register.otp': ['Register: title before the OTP', 'First, confirm your mobile number', LINE], 'w.register.otpText': ['Register: text before the OTP', 'We use it to contact you and to show your request in the Owner App.', 200],
    },
    Footer: {
      'w.footer.name': ['Name', 'Mera Wall', 40], 'w.footer.text': ['Text', 'Outdoor wall advertising marketplace. Ad. Jo De Aapko Kamai.', TEXT], 'w.footer.rights': ['Last line, after the year', 'Mera Wall. All rights reserved.', 100],
    },
  },
  ownerApp: {
    'Login and sign up': {
      'o.login.title': ['Login: title', 'Welcome, Wall Owner!', 40], 'o.login.text': ['Login: text', 'Turn your empty wall into earning space.', 120],
      'o.signup.title': ['Sign up: title', 'Create Your Account', 40], 'o.signup.text': ['Sign up: text', 'Register your wall and follow every step.', 120],
      'o.welcome.label': ['First picture: small line', 'Welcome to Mera Wall', 30], 'o.welcome.line1': ['First picture: first line', 'Your Wall,', 18], 'o.welcome.line2': ['First picture: second line', 'Your Income', 18],
      'o.welcome.point1': ['First picture: point 1', 'Register Your Wall', 24], 'o.welcome.point2': ['First picture: point 2', 'We Verify It', 24], 'o.welcome.point3': ['First picture: point 3', 'Earn Rent', 24],
    },
    'Home banner': {
      'o.banner.label': ['Small line above', 'For Wall Owners', 30], 'o.banner.line1': ['First line', 'Let Your Wall', 18], 'o.banner.line2': ['Second line', 'Earn for You', 18],
      'o.banner.text': ['Text', 'Brands advertise on it, you get the rent.', 70], 'o.banner.button': ['Button', 'Add Your Wall', 20],
    },
    'Messages at the top of Home': {
      'o.hello1.title': ['Message 1: title', 'Hello, {name} 👋', 40], 'o.hello1.text': ['Message 1: text', 'Turn your empty wall into monthly income', LINE],
      'o.hello2.title': ['Message 2: title', 'Have Another Empty Wall? 🏠', 40], 'o.hello2.text': ['Message 2: text', 'Register a house, shop or building wall', LINE],
      'o.hello3.title': ['Message 3: title', 'Brands Need Your Wall 📣', 40], 'o.hello3.text': ['Message 3: text', 'We verify it, they advertise, you earn rent', LINE],
    },
    'Section headings': {
      'o.head.overview': ['Overview', 'Your Overview', 40], 'o.head.payments': ['Payments', 'Your Payments', 40], 'o.head.request': ['Open request', 'Request in Progress', 40], 'o.head.types': ['Kinds of walls', 'Register by Type', 40],
      'o.head.recent': ['Recent walls', 'Recent Walls', 40], 'o.head.how': ['How you earn', 'How You Earn', 40], 'o.head.ready': ['Keep ready', 'Keep These Ready', 40], 'o.head.cities': ['Cities', 'Our Cities', 40],
      'o.help': ['Help: text', 'Talk to the Mera Wall team about your walls, visits or payments.', 200],
    },
  },
  advertiserApp: {
    'Login and sign up': {
      'a.login.title': ['Login: title', 'Welcome, Advertiser!', 40], 'a.login.text': ['Login: text', 'Find the right wall for your brand.', 120],
      'a.signup.title': ['Sign up: title', 'Create Your Account', 40], 'a.signup.text': ['Sign up: text', 'Find walls, ask for prices and book.', 120],
      'a.welcome.label': ['First picture: small line', 'For Brands & Businesses', 30], 'a.welcome.line1': ['First picture: first line', 'Your Brand,', 18], 'a.welcome.line2': ['First picture: second line', 'On Every Road', 18],
      'a.welcome.point1': ['First picture: point 1', 'Find a Wall', 24], 'a.welcome.point2': ['First picture: point 2', 'Get the Price', 24], 'a.welcome.point3': ['First picture: point 3', 'Go Live', 24],
    },
    'Home slider': {
      ...slide('a.slide1', 'First slide', ['Outdoor Advertising', 'Put Your Brand', 'on the Right Wall', 'Find a wall and ask for its price.', 'Find Walls']),
      ...slide('a.slide2', 'Second slide', ['Wall Painting', 'Paint Your Brand', 'on a Wall', 'Walls that are ready for painting.', 'See Walls']),
      ...slide('a.slide3', 'Third slide', ['Banners', 'Hang Your Banner', 'on a Main Road', 'Highways and markets too.', 'See Walls']),
    },
    'Messages at the top of Home': {
      'a.hello1.title': ['Message 1: title', 'Hello, {name} 👋', 40], 'a.hello1.text': ['Message 1: text', 'Find the right wall for your brand', LINE],
      'a.hello2.title': ['Message 2: title', 'Put Your Brand on the Road 📣', 40], 'a.hello2.text': ['Message 2: text', 'Choose a wall painting or a banner', LINE],
      'a.hello3.title': ['Message 3: title', 'Know the Price First 💰', 40], 'a.hello3.text': ['Message 3: text', 'Ask for a price and pay only after you accept it', LINE],
    },
    'How booking works': numbered('a.step', 'Step', [['Choose a wall', 'Look by city, road, size and type of advertisement.'], ['Ask for the price', 'Send your start date and number of months.'], ['Accept and reserve', 'The wall is reserved for you as soon as you accept our price.'], ['Your ad goes live', 'You see a photo of your advertisement on the wall in your booking.']], 200),
    'Why Mera Wall': numbered('a.reason', 'Reason', [['Verified Walls', 'Our team visits and checks a wall before it is listed.'], ['Price First', 'You pay only after you accept the price.'], ['Track Every Step', 'Follow your booking from request to live.'], ['WhatsApp Support', 'Ask our team about any wall or booking.']], 200),
    'Section headings': {
      'a.head.walls': ['Available walls', 'Available Walls', 40], 'a.head.other': ['Other cities', 'Walls in Other Cities', 40], 'a.head.campaigns': ['Campaigns', 'Your Campaigns', 40], 'a.head.city': ['By city', 'Walls by City', 40],
      'a.head.road': ['By road', 'Walls by Road', 40], 'a.head.how': ['How booking works', 'How Booking Works', 40], 'a.head.why': ['Why Mera Wall', 'Why Mera Wall', 40], 'a.help': ['Help: text', 'Talk to the Mera Wall team about walls, prices or your bookings.', 200],
    },
  },
  shared: {
    'How it works for owners (website and Owner App)': numbered('s.step', 'Step', [
      ['Register your wall', 'Add wall details, photos, location and the rent you expect. You get a Lead ID.'], ['We contact and visit you', 'Our team calls you, then a field executive visits the wall.'],
      ['We verify', 'Photos, location and ownership are checked before approval.'], ['Sign the agreement', 'After the agreement, your wall is listed for advertisers.'],
      ['Get booked and earn', 'You are told when your wall is booked, the ad is posted and payment is due.'],
    ]),
    'Login picture (both apps)': {
      's.login.line1': ['First line', 'An Outdoor', 16], 's.login.line2': ['Second line', 'Advertising', 16], 's.login.line3': ['Third line', 'Marketplace', 16],
      's.login.point1': ['Point 1', 'Find Advertising Spaces', 30], 's.login.point2': ['Point 2', 'Book & Manage Campaigns', 30], 's.login.point3': ['Point 3', 'Grow Your Business', 30],
    },
    'Headings in both apps': {
      's.head.services': ['Services', 'Our Services', 40], 's.head.booked': ['Booked walls', 'Booked Walls', 40], 's.head.testimonials': ['Testimonials', 'What People Say', 40], 's.head.news': ['News', 'Latest News', 40], 's.head.faqs': ['Questions', 'Common Questions', 40], 's.head.help': ['Help', 'Need Help?', 40],
    },
  },
});

const all = Object.values(TEXTS).flatMap((groups) => Object.values(groups).flatMap(Object.entries));
export const TEXT_LIMITS = Object.freeze(Object.fromEntries(all.map(([key, [label, , max]]) => [key, { label, max }])));
export const DEFAULT_TEXTS = Object.freeze(Object.fromEntries(all.map(([key, [, original]]) => [key, original])));

/** Large pictures: { place: { key: [name, where it is shown] } }. The first slide of the website is `banner.image`. */
export const PICTURES = Object.freeze({
  website: {
    howItWorks: ['How It Works', 'Home slider and page header'], available: ['Available Walls', 'Home slider and page header'], booked: ['Booked Walls', 'Home slider and page header'], advertisers: ['For Advertisers', 'Home slider and page header'],
    about: ['About Us', 'Page header'], register: ['Register Your Wall', 'Page header'], contact: ['Contact Us', 'Page header'], faqs: ['FAQs', 'Page header'], news: ['News', 'Page header'], policies: ['Policies', 'Page header'], closing: ['Is your wall empty?', 'Bottom of the home page'],
  },
  ownerApp: {
    ownerHome: ['Home banner', 'First banner on Home'], ownerWelcome: ['Login 1', 'First picture of the login screen'], ownerMarket: ['Login 3', 'Third picture of the login screen'],
    ownerHouse: ['House', 'Register by Type'], ownerShop: ['Shop', 'Register by Type'], ownerBuilding: ['Building', 'Register by Type'], ownerBanner: ['Banner', 'Register by Type'], ownerPainting: ['Painting', 'Register by Type'],
  },
  advertiserApp: { advLogin: ['Login 1', 'First picture of the login screen'], advSlide1: ['Slide 1', 'Home slider'], advSlide2: ['Slide 2', 'Home slider'], advSlide3: ['Slide 3', 'Home slider'] },
  shared: { login: ['Login 2 (both apps)', 'Second picture of the login screen'] },
});
export const PICTURE_KEYS = Object.freeze(Object.values(PICTURES).flatMap(Object.keys));

/** Fonts the admin can choose. '' is the original one of that place. */
export const FONTS = Object.freeze({ poppins: 'Poppins', inter: 'Inter', montserrat: 'Montserrat', dmSans: 'DM Sans', mukta: 'Mukta', playfair: 'Playfair Display' });
export const FONT_PLACES = Object.freeze({ website: 'Website', ownerApp: 'Owner App', advertiserApp: 'Advertiser App' });

/** Drafts, hidden until the admin has read them and switched them on. They describe what the system does; a lawyer should check them. */
export const DEFAULT_POLICIES = [
  { id: 'privacy', title: 'Privacy Policy', updated: '2026-12-29', published: false, text: `What we collect
Your name, mobile and WhatsApp number and city, and if you add them, your photo and your place on the map. From wall owners also the address, photos, video and location of the wall. From advertisers also the company name and, if given, the GSTIN.

Why we use it
To confirm your number, check and list walls, arrange bookings, record payments and contact you about them.

What others can see
The public sees the photos, city, size and type of an approved wall, never the owner's name, number or full address.

Deleting your account
You can ask us to delete your account. It is not possible while a booking runs or a payment is open.

Questions
Contact us with the numbers on the Contact Us page.` },
  { id: 'terms', title: 'Terms and Conditions', updated: '2026-12-29', published: false, text: `Wall owners
Give correct details and photos, and register only a wall you own or may offer. A wall is listed after our team has checked it and the agreement is signed. The rent is the one in the agreement.

Advertisers
A request is not a booking. The wall is reserved when you accept our price. You are responsible for the content of your advertisement.

Mera Wall
We may decline or remove a wall or an advertisement, and we tell you the reason.` },
  { id: 'cancellation', title: 'Cancellation and Refund Policy', updated: '2026-12-29', published: false, text: `Before you accept the price
You can cancel a request in the Advertiser App at any time, without a charge.

After you accept the price
Please contact us to cancel. We tell you whether a refund is due and record it with your booking.` },
];
