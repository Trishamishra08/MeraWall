# Advertiser App

For businesses and brands that want to advertise on walls. Open it at `/advertiser/`. It is a mobile web app in the Mera Wall colours, with a plainer design than the Owner App. The differences are in `frontend/advertiser-app/theme.js`.

| Screen | What the advertiser does |
| --- | --- |
| Login, Sign up | Mobile number and OTP. New numbers get an account automatically; Sign up (`/signup`) also asks for the company, name and city and saves them in the profile |
| Home | Chooses a city at the top and sees its walls first; searches, picks a kind of wall; sees a price waiting for an answer, campaigns, walls by city and road, booking steps, booked walls, services, testimonials, news, FAQs |
| Find Walls | Searches and filters by city, type, advertisement, facing and size |
| Wall | Sees photos and details, saves the wall, requests its price |
| Request Price | Chooses banner or painting, start date and months |
| My Bookings | Follows each request; filters by requests, confirmed, live, closed |
| Booking | Accepts the price, cancels a request, sees progress and the photo of the posted advertisement |
| Invoice | Prints or saves as PDF |
| Saved, Notifications, Profile, Support | Saved walls, updates, company details and GSTIN, WhatsApp and FAQs |

## Booking steps

Price Pending → Price Sent → Confirmed → Ad Live → Completed. A request can also be cancelled by the advertiser or declined by the team, always with a reason.

- Accepting the price reserves the wall. If two advertisers accept at the same moment, only one gets it.
- Other open requests for that wall are closed, and those advertisers are told.
- A confirmed booking can only be cancelled by the Mera Wall team. If it was paid, the invoice becomes "Refund Due".

## API for the mobile app

All paths start with `/api/v1` and need an advertiser token.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/advertiser/walls?page=1&limit=20` | One page of walls: `items`, `page`, `limit`, `total`, `hasMore`. At most 50 per page |
| GET | `/advertiser/cities` | Cities with free walls and how many each has |
| DELETE | `/advertiser/profile` | Delete the account. Refused while a booking is confirmed or money is open |

The paged list also takes `q`, `city`, `wallType`, `adMedium`, `facing`, `minArea`, `maxArea` and `saved=true`. Without `page` the answer is the whole list, as the web app uses it.

A deleted account loses its name, numbers and messages. Bookings and invoices stay for the accounts, marked "Deleted account".

## Privacy

The advertiser never sees the owner's name, phone, address, exact location or rent.
