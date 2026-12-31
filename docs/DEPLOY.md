# Putting Mera Wall online

The website, both apps and the four staff panels are on Vercel (`vercel.json`), the backend is on Render (`render.yaml`), the database on Atlas and the photos on Cloudinary.

## 1. Backend on Render

1. Sign in at render.com with GitHub and allow access to the MeraWall repository.
2. New > Blueprint > choose MeraWall. Render reads `render.yaml`.
3. Fill in what it asks for:

| Name | Value |
| --- | --- |
| `MONGODB_URI` | The same as in `backend/.env` |
| `CLOUDINARY_URL` | The same as in `backend/.env` |
| `CORS_ORIGINS` | The Vercel address, for example `https://merawall.vercel.app`. Several: put commas between them |
| `FIREBASE_SERVICE_ACCOUNT` | The whole content of the service account file from Firebase. Secret. Empty = no notifications to devices |
| `OTP_TEST_NUMBERS` | Made-up mobile numbers for testing, for example `9876543210,9000000201` |

4. Apply, and wait until it says Live. Open `https://<name>.onrender.com/api/v1/health`: it must show `{"ok":true}`.

In Atlas, Network Access must allow Render. `JWT_SECRET` is made by Render.

## 2. Website on Vercel

Project > Settings > Environment Variables, for Production:

| Name | Value |
| --- | --- |
| `VITE_DATA_MODE` | `api` |
| `VITE_API_URL` | The Render address, without `/` at the end |
| `VITE_FIREBASE_CONFIG` | The values of `firebaseConfig` as JSON, on one line. Not secret |
| `VITE_FIREBASE_VAPID_KEY` | The Web Push certificate key. Not secret |

Then Deployments > Redeploy. These values are built into the pages, so every change needs a new deployment. Without them Vercel shows the demo, which keeps its data in the browser.

## Notifications (Firebase)

`packages/client/push-sw.js` shows them and must be served at `/push-sw.js`, next to the folders of the apps. `npm run build -- --together` puts it there. To change the secret key locally: `npm run firebase:key -- PATH_OF_THE_FILE`.

## Good to know

- **Sleep:** a free Render service sleeps after 15 minutes without visitors. The next visitor waits about a minute.
- **OTP:** until an SMS provider is connected (`backend/src/integrations/sms.js`), only the test numbers can sign in as owner or advertiser, and they see the OTP on the screen. Anyone who knows a test number can use it, so never list the number of a real person.
- **One database:** a local backend with the same `MONGODB_URI` changes the same data.
- **Preview deployments** of Vercel have other addresses, so the backend refuses them unless they are in `CORS_ORIGINS`.

## Before real customers

- An SMS provider in place of `OTP_DRIVER=test`, and a paid Render plan.
- New, long passwords for all staff, and new Atlas and Cloudinary secrets.
- Remove the sample data, and make regular backups (`npm run backup`).
- `TRUST_PROXY` is 3 for Render. Check it again on another host: the sign-in limits need the visitor's real address.
