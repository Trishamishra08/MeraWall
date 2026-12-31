# Backend API

All paths start with `/api/v1`. Requests and answers are JSON. Errors look like `{ "error": { "code", "message", "fields" } }`.

A signed-in request sends `Authorization: Bearer <token>`. Each area accepts only its own kind of token.

| Area | For |
| --- | --- |
| `/public`, `/content` | Everyone, no sign-in |
| `/owner` | Wall owners |
| `/advertiser` | Advertisers |
| `/admin` | Admin |
| `/branch-manager` | Branch Manager |
| `/field-executive` | Field Executive |
| `/super-admin` | Super Admin |

## Where the code is

| Folder or file | What it does | Why it is separate |
| --- | --- | --- |
| `backend/src/server.js` | Connects to the database, then starts listening | Nothing is served before the database is ready |
| `backend/src/app.js` | Puts security, limits and all areas together | One place shows everything the API offers |
| `backend/src/config/env.js` | Reads and checks `backend/.env` | Unsafe settings stop the start |
| `backend/src/config/db.js` | Database connection | Local and Atlas work the same |
| `backend/src/core/tokens.js` | Makes tokens, saves sign-ins, checks every request | All sign-in security in one file |
| `backend/src/core/http.js`, `errors.js` | Checks input, turns errors into answers | Every route answers in the same way |
| `backend/src/core/counter.js` | Next number for MW-, BK-, INV- | Two records can never get the same ID |
| `backend/src/integrations/` | SMS, Cloudinary, local files | An outside company can be changed without touching the rest |
| `backend/src/modules/auth/` | OTP and password sign-in, sign out | OTP for owners and advertisers, password for staff |
| `backend/src/modules/owners/`, `leads/`, `payments/`, `notifications/` | What an owner can do | One folder per subject |
| `backend/src/modules/media/` | Checks uploaded photos and videos | Fake files are found before they are stored |
| `backend/src/modules/enquiries/`, `public/`, `content/` | What the website needs | Never returns private details |
| `backend/src/modules/platform/` | Connects the business rules to MongoDB, and to the `/advertiser` area and the four staff areas | The rules do not know which database is used |
| `packages/platform/src/leads.js` | Lead steps, visit, agreement, publish | Business rules, shared with demo mode |
| `packages/platform/src/bookings.js` | Request, price, accept, post, complete | |
| `packages/platform/src/money.js` | Owner rent and advertiser invoices | |
| `packages/platform/src/team.js` | Staff, branches, advertisers, enquiries | |
| `packages/platform/src/site.js` | Dashboard, reports, website content, settings | |
| `packages/platform/src/account.js` | Deleting an account | |
| `packages/shared/src/` | Statuses, roles, input checks | The apps and the backend can never disagree |

Inside a module: `*.routes.js` receives the request, `*.service.js` holds the rules, `*.model.js` describes the database record, `*.view.js` chooses what the person may see.

## Sign-in

`/<area>` stands for `owner`, `advertiser`, `admin`, `branch-manager`, `field-executive` or `super-admin`. Owners and advertisers sign in with an OTP, staff with email and password. The other routes are the same for all.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/<area>/auth/otp/request` | `{ mobile }`: sends an OTP. Owner and advertiser only |
| POST | `/<area>/auth/otp/verify` | `{ mobile, otp }`: answers `{ token, user }`. Owner and advertiser only |
| POST | `/<area>/auth/login` | `{ email, password }`: answers `{ token, user }`. The four staff areas only |
| GET | `/<area>/auth/sessions` | Where I am signed in |
| PUT | `/<area>/auth/push-token` | `{ platform, token }`: send notifications to this device. `web` for a browser, `app` for the Android or iPhone app |
| POST | `/<area>/auth/logout` | Ends this sign-in |
| POST | `/<area>/auth/logout-all` | Ends every sign-in of this person |

### How a token is checked

1. After a correct OTP or password the backend makes a random ID, saves its **hash** in the `sessions` collection, and puts the ID inside a signed JWT.
2. Each request: is the signature correct and the time not over? Then: is the hash of its ID still in `sessions`?
3. Both must be true. Deleting the record ends the sign-in at once, which a purely stateless JWT cannot do.

The token itself is never stored, so a stolen copy of the database cannot be used to sign in.

See it: `npm run sessions` lists all sign-ins. `node backend/scripts/sessions.js TOKEN` checks one token.

## Notifications to devices

Everything shown under the bell is also sent through Firebase to the person's devices.

| Collection | Holds |
| --- | --- |
| `push_tokens_web` | Tokens of browsers: the panels, and both apps opened in a browser |
| `push_tokens_app` | Tokens of the Android and iPhone apps |

A record says which person, area, sign-in and device it belongs to. It is deleted on sign-out, when the person is switched off, when the sign-in ends after 30 days, and when Firebase says the device is gone.

A phone app gets its token from the Firebase SDK and sends it with `platform: "app"` after every sign-in and whenever Firebase changes it. The message has a `link` and an `area` that say which screen to open.

## Public website

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Is the backend and its database working |
| GET | `/public/walls` | Listed walls. `?list=available` or `?list=booked` |
| GET | `/public/walls/:wallId` | One listed wall, without owner details |
| POST | `/public/enquiries` | Contact and advertiser forms |
| GET | `/content/website` | Banner, logo, texts, pictures, font, published policies, about, services, FAQs, testimonials, news, cities |
| GET | `/content/owner-app` | The part the Owner App shows |
| GET | `/content/advertiser-app` | The part the Advertiser App shows |

Register Your Wall on the website uses the owner sign-in and `POST /owner/walls`.

## Owner

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/owner/profile` | My profile |
| PUT | `/owner/profile` | Change name, WhatsApp, city |
| PUT | `/owner/profile/photo` | `{ photo }`: a new profile picture as photo data, or `''` to remove it |
| DELETE | `/owner/profile` | Delete my account |
| GET | `/owner/walls` | My walls |
| GET | `/owner/walls/summary` | Counts and rent for Home |
| GET | `/owner/walls/:leadId` | One wall with its tracking steps |
| POST | `/owner/walls` | Register a wall: form data with `data` (JSON), `front`, `road`, `side` and optional `video` |
| GET | `/owner/notifications` | My notifications |
| POST | `/owner/notifications/read` | Mark all as read |
| GET | `/owner/payments` | Rent paid and due |

## Advertiser

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/advertiser/profile` | My company |
| PUT | `/advertiser/profile` | Change it |
| DELETE | `/advertiser/profile` | Delete my account |
| GET | `/advertiser/walls` | Available walls. With `?page=1`: pages, search and filters, see [ADVERTISER_APP.md](ADVERTISER_APP.md) |
| GET | `/advertiser/walls/:id` | One wall |
| POST | `/advertiser/walls/:id/save` | `{ saved }`: keep or remove from Saved |
| GET | `/advertiser/cities` | Cities with available walls |
| GET | `/advertiser/settings` | Shortest booking, bookings open or not |
| GET | `/advertiser/bookings` | My bookings |
| GET | `/advertiser/bookings/:id` | One booking with price, invoice and steps |
| POST | `/advertiser/bookings` | Request a price for a wall |
| POST | `/advertiser/bookings/:id/accept` | Accept the price: books the wall |
| POST | `/advertiser/bookings/:id/cancel` | Cancel an open request |
| GET | `/advertiser/notifications` | My notifications |
| POST | `/advertiser/notifications/read` | Mark all as read |

## Staff

Every role has its own area: `/admin`, `/branch-manager`, `/field-executive` and `/super-admin`. An account works only in the area of its role. The routes below are written with `/admin` and are the same in all four. The role decides what is allowed: SA Super Admin, A Admin, BM Branch Manager (own branch), FE Field Executive (assigned walls).

| Method | Path | Purpose | Who |
| --- | --- | --- | --- |
| GET | `/admin/profile` | Me and my role | All |
| PUT | `/admin/profile` | Change my name, email, mobile, password. A new email or password needs `currentPassword` | All |
| GET | `/admin/notifications` | New leads, bookings, enquiries | All |
| POST | `/admin/notifications/read` | Mark all as read | All |
| GET | `/admin/dashboard` | Counts for every status | All |
| GET | `/admin/leads` | Wall leads. With `?page=1`: pages, search and filters, see below | All |
| GET | `/admin/leads/incoming` | New leads nobody has accepted yet; the panel rings for these | SA A BM |
| POST | `/admin/leads/:id/accept` | Accept a new lead: stops the ring for everyone. 409 if someone else was first | SA A BM |
| GET | `/admin/leads/:id` | One lead with everything | All |
| PUT | `/admin/leads/:id` | Edit owner and wall details | SA A BM |
| POST | `/admin/leads/:id/remarks` | Internal remark | All |
| GET | `/admin/leads/:id/assignees` | Who can take this lead | SA A BM |
| POST | `/admin/leads/:id/assign` | Give it to a field executive | SA A BM |
| POST | `/admin/leads/:id/branch` | Choose the branch | SA A |
| POST | `/admin/leads/:id/status` | Next step, or reject with a reason | FE until verification, then SA A BM |
| POST | `/admin/leads/:id/visit` | Site visit report with photos | All |
| POST | `/admin/leads/:id/photos` | Replace a wall photo | SA A BM |
| POST | `/admin/leads/:id/publish` | Show or hide on the website | SA A BM |
| GET | `/admin/owners` | Wall owners | SA A BM |
| GET | `/admin/bookings` | Bookings | All |
| GET | `/admin/bookings/:id` | One booking | All |
| POST | `/admin/bookings` | Booking made by phone | SA A BM |
| POST | `/admin/bookings/:id/quote` | Send the price | SA A BM |
| POST | `/admin/bookings/:id/decline` | Decline with a reason | SA A BM |
| POST | `/admin/bookings/:id/cancel` | Cancel with a reason | SA A BM |
| POST | `/admin/bookings/:id/post` | Advertisement is up, with a photo | All |
| POST | `/admin/bookings/:id/complete` | Booking is over, the wall is free | SA A BM |
| GET | `/admin/enquiries` | Website messages | SA A BM |
| POST | `/admin/enquiries/:id` | Answer: status and note | SA A BM |
| GET | `/admin/reports` | By city, district, day, month, employee, branch. `?from=&to=` | SA A BM |
| GET | `/admin/advertisers` | Advertisers | SA A |
| POST | `/admin/advertisers/:id/active` | Block or allow | SA A |
| GET | `/admin/payments` | Owner rent and advertiser invoices | SA A |
| POST | `/admin/payments` | Add a month of owner rent | SA A |
| POST | `/admin/payments/:id/paid` | Rent paid | SA A |
| POST | `/admin/invoices/:id/paid` | Advertiser paid | SA A |
| POST | `/admin/invoices/:id/refunded` | Refund done | SA A |
| GET | `/admin/staff` | Team | SA A |
| POST | `/admin/staff` | Add a person with email and password | SA A |
| PUT | `/admin/staff/:id` | Change, set a new password, or switch off | SA A |
| GET | `/admin/content` | Website content | SA A |
| PUT | `/admin/content` | Change it | SA A |
| GET | `/admin/activity` | Who changed what | SA A |
| GET | `/admin/branches` | Branches | SA A BM |
| POST | `/admin/branches` | Add a branch | SA |
| PUT | `/admin/branches/:id` | Change a branch | SA |
| GET | `/admin/settings` | System settings | SA A BM |
| PUT | `/admin/settings` | Change them | SA |

The paged lead list takes `page`, `limit` (at most 50), `q` (ID, name, mobile, city, PIN), `status` (several with commas), `city`, `district`, `from`, `to`, `branchId`, `assignedTo` (a staff ID or `none`), `published` and `duplicate=true`.

## The complete flow

1. **Owner** signs in and registers a wall with photos: `POST /owner/walls`. It gets an ID such as MW-1001, goes to the branch of its district, and staff are told.
2. **Branch Manager** gives it to a field executive: `assign`.
3. **Field Executive** contacts the owner, plans the visit and reports it: `status`, `visit`.
4. **Branch Manager** approves, then records the agreement: `status`. The wall is now Available.
5. **Website** and **Advertiser App** show it: `GET /public/walls`, `GET /advertiser/walls`.
6. **Advertiser** requests a price: `POST /advertiser/bookings`. Staff send it: `quote`. The advertiser accepts: `accept`. The wall is Booked and an invoice exists.
7. **Admin** records the payment: `invoices/:id/paid`.
8. **Field Executive** puts up the advertisement and adds a photo: `post`. The wall is Ad Active and the owner's rent is due.
9. **Admin** pays the owner: `payments/:id/paid`.
10. **Branch Manager** ends the booking: `complete`. The wall is Available again.

The owner and the advertiser get a notification at each step that concerns them. `backend/test/platform-api.test.js` runs this flow.

## Backup

`npm run backup` saves the database to `<home>/.merawall/backups`. `BACKUP_DIR` in the environment changes the folder. `node backend/scripts/backup.js restore FOLDER` puts it back, only into an empty database. On the server, run the backup once a day.
