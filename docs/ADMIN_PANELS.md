# Admin Panels

Four panels, one for each role, and one set of screens (`packages/panel`).

| Panel | Address | Colour |
| --- | --- | --- |
| Super Admin Panel | `/super-admin/` | Maroon |
| Admin Panel | `/admin/` | Maroon |
| Branch Manager Panel | `/branch-manager/` | Blue |
| Field Executive Panel | `/field-executive/` | Green |

An account opens only the panel of its role; the others refuse it and name the right one. Each panel keeps its own sign-in, so an Admin and a Branch Manager can be signed in side by side in one browser. The colours are in each panel's `vite.config.js`.

Staff sign in with email and password. Everyone changes the own name, email, mobile and password in My Account (click your name in the menu). An Admin or Super Admin sets a new password on the Staff page when someone forgot it; a Super Admin who is locked out runs `npm run super-admin -- <email> "<name>"`. The menu shows only what the role can use, and the backend checks every request again.

## Roles

| Can do | Super Admin | Admin | Branch Manager | Field Executive |
| --- | :-: | :-: | :-: | :-: |
| Records they see | All | All | Own branch | Assigned to them |
| See leads, contact owners, report visits, post advertisements | ✓ | ✓ | ✓ | ✓ |
| Edit, assign, approve, reject, agreement, publish | ✓ | ✓ | ✓ | |
| Enquiries, prices, bookings, reports, export | ✓ | ✓ | ✓ | |
| Advertisers, payments, website content, activity history | ✓ | ✓ | | |
| Staff accounts | All roles | Branch Managers and Field Executives | | |
| Branches, system settings | ✓ | | | |

Permissions belong to the role and are set in `packages/shared/src/roles.js`. Someone gets a role on the Staff page. Switching a person off signs them out at once and frees their leads.

A field executive never sees prices, payments or an advertiser's phone number.

## Branches

A branch has districts. A new wall goes to the branch of its district by itself. A district belongs to one branch only. A wall outside every district has no branch, and Admin or Super Admin chooses one on the wall's page.

## New leads ring

When an owner registers a wall, the panel rings for every Admin and for the managers of that branch, on any page, until one of them presses **Accept**. Contacting or rejecting the lead stops it too. The ring starts within 10 seconds, or up to a minute later if the tab has long been in the background.

The panel must be open and signed in. A browser plays sound only after a click or key press on the page, so after a reload the box says "Click anywhere to turn on the ring".

## What each step needs

| Step | Needs |
| --- | --- |
| Site Visit | A visit date |
| Under Verification | The visit report: three checks, measured size, note, 1 to 3 photos, GPS if possible |
| Available | The agreement: rent per month, start date, months |
| Rejected | A reason, which the owner sees |
| Booked, Ad Active | Set by the booking, never by hand |
| Advertisement posted | The advertiser's payment (can be switched off in Settings) and a photo |

## Document checklist

| Client asked for | Where |
| --- | --- |
| Dashboard: total, new, contacted, verification, approved, rejected, available, booked, active | Dashboard |
| New Wall Leads with ID, customer, mobile, city, size, photo, map, rent, date, staff, status, remarks | New Wall Leads |
| All Wall Leads, Verified Walls, Rejected Leads | Own pages |
| View and download photos and video, map, edit, assign, status, remarks, WhatsApp, phone | Wall page |
| Convert approved leads into Wall Inventory | "Agreement signed: make available" |
| Wall Inventory, publish and unpublish | Wall Inventory |
| Owners, Advertisers, Payments, Staff | Own pages |
| Reports by city, district, day, month and employee | Reports, plus by branch |
| Excel and CSV export | On every list |
| Search and filters: city, date, status | Wall lists |
| Website CMS: banner, logo, all texts, pictures and fonts of the website and both apps, policies, About, services, contact, FAQs, blogs, testimonials, cities | Website and Apps |
| Activity history, duplicate check | Activity History; "Duplicate?" mark on a lead |
| New lead notification | Bell, pop-up and a ring in the panel |

## Payments

The panel records money that has already moved. It does not transfer money. A rent entry for the owner is created when an advertisement goes live; add later months with "Add owner rent".
