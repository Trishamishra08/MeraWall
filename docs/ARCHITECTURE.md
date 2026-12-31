# Mera Wall: System Architecture

Mera Wall is an outdoor wall advertising marketplace. Owners register empty walls, the Mera Wall team verifies them, and advertisers book them.

The platform is **2 mobile apps + 1 public website + 4 staff panels on one common backend**.

## 1. System overview

```mermaid
flowchart TB
  subgraph Clients
    OA["Owner App<br/>wall owners"]
    AA["Advertiser App<br/>businesses, brands"]
    PW["Public Website<br/>everyone"]
    AP["Admin Panel<br/>Admin"]
    BP["Branch Manager Panel<br/>Branch Managers"]
    FP["Field Executive Panel<br/>Field Executives"]
    SP["Super Admin Panel<br/>Super Admin"]
  end
  subgraph API["Common Backend API"]
    R1["/owner"]
    R2["/advertiser"]
    R3["/public"]
    R4["/admin"]
    R6["/branch-manager"]
    R7["/field-executive"]
    R5["/super-admin"]
    M["Business modules<br/>leads, inventory, bookings, payments, media, notifications, content"]
  end
  OA --> R1
  AA --> R2
  PW --> R3
  AP --> R4
  BP --> R6
  FP --> R7
  SP --> R5
  R1 & R2 & R3 & R4 & R5 & R6 & R7 --> M
  M --> DB[("MongoDB")]
  M --> EXT["Integrations<br/>SMS/OTP, WhatsApp, push, email, cloud storage, maps"]
```

Three rules keep it clean:

1. **Clients never contain business rules.** They call the API, which decides.
2. **Each client has its own API area and its own kind of sign-in token.** An owner's token is refused on every other area.
3. **Rules used by more than one place live once** in `packages/shared`: statuses, roles, form validation. The rules for staff, bookings and payments are in `packages/platform`.

## 2. Who uses what

| Client | Users | Purpose | State |
| --- | --- | --- | --- |
| Owner App | Wall owners | Register walls, follow requests, see earnings | Built |
| Advertiser App | Businesses, brands | Find available walls, request a price, follow bookings | Built |
| Public Website | Everyone | Information, wall registration, available and booked walls | Built |
| Admin Panel | Admin | Daily work of all branches: leads, bookings, payments, staff, content | Built |
| Branch Manager Panel | Branch Managers | Daily work of the own branch: leads, verification, inventory, bookings | Built |
| Field Executive Panel | Field Executives | Assigned walls: visits, reports, posting advertisements | Built |
| Super Admin Panel | Super Admin | Platform control: admins, roles, branches, settings, global reports | Built |

## 3. Repository structure

```
merawall/
├── frontend/                One folder per client: pages only
│   ├── .env                 Settings of all clients (copy of .env.example)
│   ├── public-website/
│   ├── owner-app/
│   ├── advertiser-app/
│   ├── admin-panel/
│   ├── branch-manager-panel/
│   ├── field-executive-panel/
│   └── super-admin-panel/
├── packages/
│   ├── shared/              Statuses, roles, wall options, validation, default content
│   ├── platform/            Business rules for staff, bookings, payments, branches, content
│   ├── ui/                  Colours, fonts, basic components
│   ├── client/              Used by every client: API access, session, OTP form, wall form, app frame, demo mode
│   └── panel/               All screens of the four staff panels
├── backend/
│   ├── .env                 Settings of the API (copy of .env.example)
│   ├── src/                 config, core, integrations, modules, app.js
│   ├── scripts/             Development database, sample data, first super admin
│   └── test/
├── scripts/                 Development server and build for all clients
└── apps.config.js           Name and path of each client
```

**What may depend on what:** `frontend → panel → client → platform, ui → shared` and `backend → platform, shared`. Clients never import from each other or from the backend.

**One set of rules, two stores.** `createPlatform(store)` holds the rules. The backend gives it a MongoDB store, demo mode gives it a browser store. So what works in the demo works the same with the backend.

### Inside a backend module

```
request → routes (read input, check it) → service (business rules) → model (database)
                                        ↘ view (what this audience may see)
```

Example: `leads` has one record and several views. An owner never receives staff-only fields such as the duplicate mark or remarks, and an advertiser never receives anything about the owner.

## 4. Lead lifecycle

```mermaid
stateDiagram-v2
  [*] --> NEW
  NEW --> CONTACTED
  CONTACTED --> SITE_VISIT_PENDING
  SITE_VISIT_PENDING --> UNDER_VERIFICATION
  UNDER_VERIFICATION --> APPROVED
  APPROVED --> AGREEMENT_PENDING
  AGREEMENT_PENDING --> AVAILABLE
  AVAILABLE --> BOOKED
  BOOKED --> ACTIVE
  BOOKED --> AVAILABLE
  ACTIVE --> AVAILABLE
```

- A lead can be **rejected**, with a reason, at any step before AVAILABLE.
- The backend refuses any other jump, for example NEW straight to APPROVED.
- Each change is recorded with who made it and when, and the owner is notified.

**A lead becomes an inventory wall at AVAILABLE**, once the agreement is recorded. It keeps the same number, so the Lead ID is also the Wall ID.

### Booking lifecycle

```mermaid
stateDiagram-v2
  [*] --> REQUESTED
  REQUESTED --> QUOTED
  QUOTED --> CONFIRMED
  CONFIRMED --> ACTIVE
  ACTIVE --> COMPLETED
  REQUESTED --> DECLINED
  QUOTED --> DECLINED
  REQUESTED --> CANCELLED
  QUOTED --> CANCELLED
  CONFIRMED --> CANCELLED
```

The wall follows its booking: CONFIRMED makes it BOOKED, ACTIVE makes it ACTIVE, and the end makes it AVAILABLE again.

## 5. Staff roles

| Permission | Super Admin | Admin | Branch Manager | Field Executive |
| --- | :-: | :-: | :-: | :-: |
| Platform settings, branches | ✓ | | | |
| Staff accounts | ✓ | ✓ | | |
| Website content (CMS) | ✓ | ✓ | | |
| Advertisers, payments | ✓ | ✓ | | |
| Reports | ✓ | ✓ | ✓ | |
| Edit, assign and approve leads; inventory | ✓ | ✓ | ✓ | |
| View and verify leads | ✓ | ✓ | ✓ | ✓ |
| **Records they can see** | All | All | Own branch | Assigned to them |

This table is defined in `packages/shared/src/roles.js` and checked by the backend on every request. Details: [ADMIN_PANELS.md](ADMIN_PANELS.md).

## 6. Data

| Collection | Holds |
| --- | --- |
| owners, advertisers | Mobile (unique), name, contact and company details |
| staff, branches | Team members with email (unique), password hash, role and branch; districts of each branch |
| signin_otps, signin_otp_counts | Hashed code, tries, expiry; how many codes a number was sent this hour, and wrong passwords per staff email. Removed automatically |
| sessions | One record per sign-in: person, device, last use, hash of the token's id. Removed at sign-out or after 30 days |
| leads | Wall details, address, location, media, status, history, visit report, agreement |
| bookings, invoices | Advertiser requests, prices, posted photo; money due from advertisers |
| payments | Rent paid or due to an owner |
| enquiries | Messages from the website |
| notifications, alerts | Messages for owners; messages for staff and advertisers |
| activities | Who changed what |
| contents | Website content and settings |
| counters | Last numbers used, so two records never share an ID |

## 7. Security

- Staff passwords are stored only as salted scrypt hashes. After 10 wrong tries an email is locked for 15 minutes.
- OTP sign-in for owners and advertisers: 5-minute expiry, 5 tries, 30-second resend gap, single use, stored hashed, at most 10 an hour per number, limits per IP address.
- A login token (JWT) works only while its session is in the database. Signing out, blocking, switching off staff, changing a staff email or password and deleting an account end it at once. The token itself is never stored.
- `POST /<area>/auth/logout` ends one sign-in, `/auth/logout-all` ends it on every device.
- Uploads are recognised by their actual contents, not the file name. Photos up to 10 MB, video up to 50 MB.
- The API checks every form again, whatever the app already checked.
- The backend never starts without a strong `JWT_SECRET`. In production it also needs a database address, the allowed websites and a real SMS provider.
- Photo links use long random names. Anyone who has a link can open it.

## 8. Technology

| Part | Choice | Why |
| --- | --- | --- |
| Clients | React, Vite, Tailwind | Same stack as Jaipurio |
| Backend | Node.js, Express | Named in the architecture brief |
| Database | MongoDB | Named in the brief; suits wall records with media and history |
| Files | Cloudinary, or local disk for development | Chosen by `STORAGE_DRIVER`. `npm run media:upload` copies local files to Cloudinary |

## 9. Requirement map

| Requirement from the PRD | Where it lives |
| --- | --- |
| Wall registration, unique Lead ID | Owner App (built), Public Website (built) |
| Duplicate check | Backend, shown in the Admin Panel |
| New Wall Leads, assignment, remarks, inventory, publish / unpublish | Admin Panels |
| Available and booked walls | Public Website, Advertiser App |
| CMS: banners, texts, pictures, fonts, policies, FAQs, blogs, testimonials, cities | Admin Panels, Website and Apps |
| Reports, Excel and CSV export | Admin Panels |
| WhatsApp | Chat links everywhere. Automatic messages need a provider |
| SMS, email | Need a provider |
| Notifications to devices | Built with Firebase for browsers. The backend is ready for the phone apps too |
| Backups, SSL, hosting, cloud storage | Deployment |

## 10. Before launch

1. SMS provider for OTP: `backend/src/integrations/sms.js`. The backend refuses to start in production without one.
2. `STORAGE_DRIVER=cloudinary` and `CLOUDINARY_URL` on the server.
3. Hosting, domain, HTTPS and a daily database backup.
4. `npm run super-admin -- <email> "<name>"` once, sign in with the password it prints and change it in My Account, then add branches and staff in the Super Admin Panel.
5. Optional: automatic WhatsApp messages, push notifications, a payment gateway, store packages for both apps.
