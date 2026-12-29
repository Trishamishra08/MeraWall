/**
 * The original pictures of the website and the apps, by the keys of PICTURES. They are in Cloudinary, in merawall/design, not in the code.
 * An admin's own picture replaces one of them (Website and Apps). f_auto,q_auto: the best format and quality for each browser.
 */
export const designPhoto = (name) => `https://res.cloudinary.com/hczjl22m/image/upload/f_auto,q_auto/v1/merawall/design/${name}`;
const all = (names) => Object.fromEntries(Object.entries(names).map(([key, name]) => [key, designPhoto(name)]));

export const SITE_PICTURES = all({
  banner: 'hero-owner.jpg', howItWorks: 'hero-verify.jpg', available: 'hero-wall.jpg', booked: 'hero-booked.jpg', advertisers: 'hero-city.jpg', about: 'hero-owner.jpg', register: 'hero-owner.jpg',
  news: 'hero-city.jpg', contact: 'hero-verify.jpg', faqs: 'hero-verify.jpg', policies: 'hero-verify.jpg', closing: 'hero-owner.jpg',
});
export const OWNER_PICTURES = all({
  ownerHome: 'owner-home.jpg', ownerWelcome: 'login-welcome.jpg', ownerMarket: 'login-marketplace.jpg', ownerHouse: 'type-house.jpg', ownerShop: 'type-shop.jpg',
  ownerBuilding: 'type-building.jpg', ownerBanner: 'hoarding.webp', ownerPainting: 'banner-painting.webp',
});
export const ADVERTISER_PICTURES = all({ advLogin: 'login-brand.jpg', advSlide1: 'slide-billboard.jpg', advSlide2: 'slide-painting.jpg', advSlide3: 'slide-banner.jpg' });
export const SHARED_PICTURES = all({ login: 'login-banner.jpg' });
