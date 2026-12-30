# Owner App

For people who own or manage a wall and want to earn from it. It is a mobile web app that can be added to the phone's home screen.

## Screens

| Screen | What the owner does |
| --- | --- |
| Login, Sign up | Enters a mobile number and OTP. New numbers get an account automatically; Sign up (`/signup`) also asks for the name and city and saves them in the profile |
| Home | Sets their city, searches and filters walls, opens alerts; sees banner, shortcuts, wall counts, estimated rent, payments, the request in progress, registration by type, recent walls, how it works, what to keep ready, booked walls, services, cities, testimonials, news and FAQs |
| My Walls | Filters by All, Under Review, Approved, Booked, Rejected, wall type and city; searches by ID, city, wall type, road or PIN |
| Approved Walls | Opens approved walls directly from the bottom bar |
| Wall Details | Swipes through photos and video; sees size, rent, features and address; opens the map, calls support, shares a listed wall |
| Request Tracking | Opens from "Track Request"; follows the 7 steps; contacts support on WhatsApp |
| Register Your Wall | Fills 4 steps: Owner, Wall, Photos and location, Review. Gets a Lead ID |
| Requests | Sees registrations that are still in progress |
| Earnings | Sees estimated rent, received and pending payments |
| Invoice | Opens from a payment or alert; prints or saves as PDF |
| Notifications | Reads updates for every status change; opens from the bell in every header |
| Profile | Edits name, WhatsApp number and city |
| How It Works | Reads the five steps from registration to earning |
| Support | Opens WhatsApp or a call; reads FAQs |

## Registration form

| Step | Fields |
| --- | --- |
| Owner | Name, WhatsApp, full address, city, district, state, PIN code. The mobile number comes from sign-in |
| Wall | House / Shop / Building, banner / painting, length, height, available area, own / rented, main road / highway / market, rent and monthly / yearly |
| Photos | Front, road and side photos (required), video (optional), GPS location or typed coordinates |
| Review | Check everything, then submit |

- Every field is checked when the owner leaves it, again on Continue, and once more by the server. Names and places take letters only, the address needs at least 10 characters, and the location must be in India. The rules are in `packages/shared/src/schemas.js`.
- Typed details are saved on the phone, so closing the app loses nothing. Photos must be picked again.
- Large photos are made smaller before upload to save data.
- If the internet drops during submit, trying again does not create a second lead.

## How figures are calculated

- **Under Review**: Submitted, Contacted, Site Visit, Under Verification.
- **Approved**: Approved and every later status.
- **Estimated Monthly Rent**: expected rent of all approved walls. Yearly rent is divided by 12.

## Design

The structure follows the approved mockup. Colours, fonts (Playfair Display and Poppins), sizes and section headings follow jaipurio.in measured at phone width: 18px headings, 10 to 13px text, a 58px bottom bar. They are set in `packages/ui`, so all future clients share them.

The top of Home follows the layout the client chose: location and bell, greeting, search and filter. It has no logo, menu button or moving strip; the shortcuts, the bottom bar and Profile lead to every page. The same search bar is on My Walls (`WallSearch.jsx`).

The home page slides between two banners. The first (`HomeBanner.jsx`) is a client photo with its caption as text. The second uses the client photo `brand/home-banner-clean.png` as background. Its text, button and the ad on the wall are real page elements (`WallBanner.jsx` in `packages/client`). The login screen slides between three banners: `WelcomeBanner.jsx` (client photo), the shared `LoginBanner.jsx` and `OwnerLoginBanner.jsx`; their words are text too.

## API used

All paths start with `/api/v1`. Everything except sign-in and content needs an owner token.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/owner/auth/otp/request` | Send OTP |
| POST | `/owner/auth/otp/verify` | Sign in |
| GET, PUT | `/owner/profile` | Read or change profile. `location` is the place chosen on the map (`lat`, `lng`), or `null` when only the city was typed. The map (`packages/client/src/map/`) is a sample until `VITE_GOOGLE_MAPS_KEY` is set, then Google Maps; GPS is real in both |
| PUT | `/owner/profile/photo` | Add, change or remove the profile picture |
| DELETE | `/owner/profile` | Delete the account. Refused while a wall is booked or rent is due |
| GET | `/owner/walls` | List my walls |
| GET | `/owner/walls/summary` | Home counts and rent |
| GET | `/owner/walls/:leadId` | One wall with tracking |
| POST | `/owner/walls` | Register a wall (`data` as JSON, plus `front`, `road`, `side`, `video` files) |
| GET | `/owner/notifications` | List notifications |
| POST | `/owner/notifications/read` | Mark all as read |
| GET | `/owner/payments` | Payments and totals |
| GET | `/content/owner-app` | Announcement bar, texts, pictures, font, names of the policies, support numbers, FAQs, services, cities, testimonials, news |
| GET | `/public/walls?list=booked` | Booked walls on Home |

## Before launch

- [ ] Connect an SMS provider in `backend/src/integrations/sms.js`. Today the OTP is shown on screen.
- [x] Cloud storage: Cloudinary, set in `backend/.env`.
- [ ] Package for Play Store and App Store.
- [ ] Send notifications by WhatsApp, SMS and push. Today they appear inside the app only.
- [ ] Have the FAQ answers checked by the business.

## Match with the client document

Source: [mera-wall-requirements.md](requirements/mera-wall-requirements.md)

| Client asked for | In the Owner App |
| --- | --- |
| Register wall: owner, wall, rent, photos, video, location | Register Your Wall, 4 steps |
| Banner or painting; monthly or yearly charge | Wall step |
| WhatsApp connect option | Registration form, Home, wall details, Support |
| Unique Lead ID after submit | Success screen |
| All 10 lead statuses | Tracking and status badges |
| Booked walls | Booked filter in My Walls (shown once a wall is booked) |
| Pop-up messages: new, approved, booked, payment pending, posted | Pop-up alerts and Notifications |
| Invoice link | Invoice screen |
| How it works, FAQs, contact | How It Works, Support |

**Not in this app:** news pop-ups are on the website. Admin pages belong to the Admin Panel. Available Walls, Booked Walls for the public, About Us and For Advertisers belong to the Public Website.

## Demo mode

With `VITE_DATA_MODE=demo` the app answers its own requests from `packages/client/src/demo`, using the same rules as the backend. Use the Admin Panel to move a wall through its statuses. Data stays in the browser. Photos are stored small, and a video is kept only until the page is reloaded. With `VITE_DATA_MODE=api` the same screens use the backend.
