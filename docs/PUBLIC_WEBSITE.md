# Public Website

Run `npm run dev` and open http://localhost:5180/user/.

## Document checklist

Addresses below come after `/user`, for example `/user/about`.

| Required | Where |
| --- | --- |
| Home | `/` |
| About Us, Services | `/about` |
| How It Works | `/how-it-works` |
| Register Your Wall: form, mobile number, photos, video, location, unique Lead ID | `/register` |
| WhatsApp connect | Registration page, Contact page, footer, floating button |
| Available Walls | `/available-walls`, with city, type and advertisement filters |
| Booked Walls | `/booked-walls` |
| For Advertisers | `/advertisers`, with an enquiry form and a link to the Advertiser App |
| Contact Us: mobile, WhatsApp | `/contact`, with a message form |
| FAQs | `/faqs` |
| Testimonials, blogs, news pop-up | Home and `/news`. They show once someone adds them in Website and Apps |

Each wall also has its own page, `/walls/<Wall ID>`, with a button to request its price in the Advertiser App.

Every text, banner, logo, large photo, font, policy, FAQ and city is changed in the Admin Panel under Website and Apps. Labels of form fields, error messages and the layout are part of the code. The original texts are in `packages/shared/src/texts.js`; pages read them with `useText()`. The original pictures are in Cloudinary (`merawall/design`), listed in `packages/client/src/built-in-pictures.js`; only the logos and app icons are files in the code.

Policies (`/policies/privacy`, `/policies/terms`, `/policies/cancellation`) are drafts and stay hidden until they are switched on there.

## Design

The style follows a reference video chosen by the client: full-screen photos behind the menu, plain titles and a slider whose next card grows into the background (`HeroSlider.jsx`). Its slides lead to the main pages. The first one shows the banner from Website and Apps (three lines, button and picture); the words of the others are under Website texts. All four waiting cards fit on the screen, and a new slide comes every 3 seconds. On phones the banner is compact: only the title and an arrow button, with the cards right below it. The slider pauses under the mouse and for visitors who prefer less motion. Each slide has a `focus`, the place of its subject in the photo, so that its card shows it whole, and may have a `height`, the part of the photo to keep on wide screens (0% = top). The page is white and uses the full width of the screen. The title font, the shade behind the words and all animations are in `index.css`. Titles come up word by word (`Words.jsx`), and sections animate once when they are scrolled into view (`Reveal.jsx`); visitors who prefer less motion see them without movement.

## What the public can see

Wall ID, type, size, facing, advertisement type, city, district, state and photos.
Never the owner's name, phone, address, PIN code, exact location or expected rent. Price is shown as "On enquiry".

A wall appears at **Available** and moves to Booked Walls at **Booked** or **Ad Active**. Staff can hide it with Unpublish.

## Enquiries

Advertiser and contact forms save an enquiry with a reference such as `ENQ-1001`. The team answers it in the Admin Panel under Enquiries and can turn it into a booking there.

## At launch

- Set the three client addresses in `frontend/.env`.
- Have a lawyer check the policies, then switch them on.
- Confirm the About text, services and FAQs in Website and Apps.
