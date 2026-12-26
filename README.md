# Mera Wall

Ad. Jo De Aapko Kamai. An outdoor wall advertising marketplace: a public website, two apps and two admin panels on one backend.

- [Client requirements](docs/requirements/mera-wall-requirements.md) (original document)
- [System architecture](docs/ARCHITECTURE.md)
- [Public Website](docs/PUBLIC_WEBSITE.md), [Owner App](docs/OWNER_APP.md), [Advertiser App](docs/ADVERTISER_APP.md), [Admin Panels](docs/ADMIN_PANELS.md)
- [Logo files](brand/) and [design references](docs/design/)

## Run it

Needs Node.js 22 or newer. No backend or database is needed.

1. `npm install`
2. Copy `.env.example` to `.env`
3. `npm run dev`

| Open | Sign in with |
| --- | --- |
| Website: http://localhost:5180/user/ | Nothing, except to register a wall |
| Owner App: http://localhost:5180/owner/ | Any 10-digit mobile number |
| Advertiser App: http://localhost:5180/advertiser/ | Any 10-digit mobile number |
| Admin Panel: http://localhost:5180/admin/ | Choose a sample person on the sign-in page |
| Super Admin Panel: http://localhost:5180/super-admin/ | 9000000001 |

This is demo mode: all five share sample data in your browser, so a change in one shows in the others. The OTP is shown on screen. To start again with fresh samples, clear the site data for `localhost:5180` in the browser.

## Follow one wall through the whole system

1. **Website**: register a wall. You get a Lead ID.
2. **Admin Panel, Branch Manager**: open it in New Wall Leads and assign a field executive.
3. **Admin Panel, Field Executive**: mark as contacted, schedule the visit, send the visit report.
4. **Branch Manager**: approve, send the agreement, enter the agreed terms. The wall is now on the website and in the Advertiser App.
5. **Advertiser App**: open the wall and request its price.
6. **Branch Manager**: open the booking and send a price.
7. **Advertiser App**: accept it. The wall is reserved and an invoice is created.
8. **Admin**: in Payments, From advertisers, record the payment.
9. **Field Executive**: in Ads to Post, add the photo. The advertiser sees it, and the owner sees the rent due.
10. **Admin**: in Payments, pay the owner. When the period is over, end the booking and the wall is available again.

A panel keeps one person signed in at a time. Sign out to change role.

## Settings

One `.env` in this folder serves all clients. Restart after a change.

| Name | Meaning |
| --- | --- |
| `VITE_DATA_MODE` | `demo` runs alone, `api` uses the backend |
| `VITE_API_URL` | Backend address for a production build in api mode |
| `VITE_WEBSITE_URL`, `VITE_OWNER_APP_URL`, `VITE_ADVERTISER_APP_URL` | Where links between the clients go |
| `PORT`, `API_PROXY` | Development server and backend address |

The path of each client is in `apps.config.js`. Backend settings are in `backend/.env.example`.

## Commands

| Command | Does |
| --- | --- |
| `npm run dev` | Runs all five clients in demo mode |
| `npm run dev:full` | Runs the database, the backend and all five clients together |
| `npm run seed` | Adds sample branches, staff, walls and an advertiser to that database |
| `npm run super-admin -- 98XXXXXXXX "Full Name"` | Creates the first Super Admin on a new installation |
| `npm run build` | Builds every client into its `dist` folder. Add `-- owner-app` for only one |
| `npm run build:api` | The same for the real backend, without demo code |
| `npm run preview` | Opens the built files on http://localhost:5190 |
| `npm test` | Runs all tests |
