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
| Testimonials, blogs, news pop-up | Home and `/news`. They show once someone adds them in Website Content |

Each wall also has its own page, `/walls/<Wall ID>`, with a button to request its price in the Advertiser App.

Text, banner, logo, FAQs and cities are changed in the Admin Panel under Website Content.

## What the public can see

Wall ID, type, size, facing, advertisement type, city, district, state and photos.
Never the owner's name, phone, address, PIN code, exact location or expected rent. Price is shown as "On enquiry".

A wall appears at **Available** and moves to Booked Walls at **Booked** or **Ad Active**. Staff can hide it with Unpublish.

## Enquiries

Advertiser and contact forms save an enquiry with a reference such as `ENQ-1001`. The team answers it in the Admin Panel under Enquiries and can turn it into a booking there.

## At launch

- Set the three client addresses in `.env`.
- Confirm the About text, services and FAQs in Website Content.
