import { z } from 'zod';
import { LEAD_STATUS } from './lead-status.js';
import { AD_MEDIUMS, FACINGS, OWNERSHIPS, RENT_PERIODS, WALL_TYPES } from './wall.js';

export const text = (label, max) =>
  z.string({ error: `${label} is required` }).trim().min(2, `${label} is required`).max(max, `${label} is too long`);
const choice = (obj, message) => z.enum(Object.keys(obj), { error: message });
const feet = (label) =>
  z.coerce.number({ error: `Enter the ${label} in feet` }).min(1, `Enter the ${label} in feet`).max(1000, `${label} looks too large`);

export const mobileSchema = z.string({ error: 'Mobile number is required' }).trim()
  .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number');

export const emailSchema = z.string({ error: 'Email is required' }).trim().toLowerCase().max(120, 'Email is too long').pipe(z.email('Enter a valid email address'));
/** Staff sign-in. The length is not checked here: a wrong password is simply wrong. */
export const loginSchema = z.object({ email: emailSchema, password: z.string({ error: 'Enter your password' }).min(1, 'Enter your password').max(200, 'Password is too long') });

export const otpSchema = z.string().regex(/^\d{6}$/, 'Enter the 6-digit OTP');

export const requestOtpSchema = z.object({ mobile: mobileSchema });
/** `web` = a browser, `app` = the Android or iPhone app. */
export const pushTokenSchema = z.object({ platform: z.enum(['web', 'app']), token: z.string().trim().min(20).max(4096) });
export const verifyOtpSchema = z.object({ mobile: mobileSchema, otp: otpSchema });

/** Names of people and places: letters of any language, no digits or symbols such as @ and #. */
const nameText = (label, max) => text(label, max)
  .regex(/^[\p{L}\p{M}\s.,'’&()/-]+$/u, `${label} can contain only letters`).regex(/\p{L}.*\p{L}/u, `${label} is required`);

export const ownerStepSchema = z.object({
  ownerName: nameText('Owner name', 80),
  whatsapp: mobileSchema,
  address: text('Full address', 300).min(10, 'Enter the full address: house number, road and area').regex(/\p{L}{2}/u, 'Enter the full address: house number, road and area'),
  city: nameText('City', 60),
  district: nameText('District', 60),
  state: nameText('State', 60),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit PIN code'),
});

export const wallShape = z.object({
  wallType: choice(WALL_TYPES, 'Choose the wall type'),
  adMedium: choice(AD_MEDIUMS, 'Choose banner or painting'),
  ownership: choice(OWNERSHIPS, 'Choose the ownership'),
  facing: choice(FACINGS, 'Choose what the wall faces'),
  lengthFt: feet('length'),
  heightFt: feet('height'),
  areaSqFt: z.coerce.number({ error: 'Enter the available area' }).min(1, 'Enter the available area'),
  rentAmount: z.coerce.number({ error: 'Enter the expected rent' }).int('Enter a whole amount')
    .min(100, 'Rent must be at least ₹100').max(10_000_000, 'Rent looks too large'),
  rentPeriod: choice(RENT_PERIODS, 'Choose monthly or yearly'),
});

/** Only judged once both sides are usable; otherwise their own messages say enough. */
export const areaFits = (w) => !(w.lengthFt >= 1 && w.heightFt >= 1) || w.areaSqFt <= w.lengthFt * w.heightFt;
export const areaError = { path: ['areaSqFt'], message: 'Area cannot be more than length × height' };

export const wallStepSchema = wallShape.refine(areaFits, areaError);

export const locationSchema = z.object({
  lat: z.coerce.number().min(-90, 'Latitude is not valid').max(90, 'Latitude is not valid'),
  lng: z.coerce.number().min(-180, 'Longitude is not valid').max(180, 'Longitude is not valid'),
});

const degrees = (label, min, max) => z.coerce.number({ error: `Enter a valid ${label}` })
  .min(min, `This ${label} is not in India`).max(max, `This ${label} is not in India`);
/** Where a wall stands. The limits also catch latitude and longitude typed the wrong way round. */
export const wallLocationSchema = z.object({ lat: degrees('latitude', 6, 38), lng: degrees('longitude', 68, 98) });

/** Full registration payload sent with the photos. `clientRef` makes a retried submit safe. */
export const createLeadSchema = z.object({
  ...ownerStepSchema.shape,
  ...wallShape.shape,
  location: wallLocationSchema,
  clientRef: z.uuid(),
}).refine(areaFits, areaError);

export const ENQUIRY_TYPES = Object.freeze({ ADVERTISER: 'Advertiser', CONTACT: 'Contact' });

export const optionalText = (max) => z.string().trim().max(max, 'This is too long').default('');

export const enquirySchema = z.object({
  type: choice(ENQUIRY_TYPES, 'Choose the enquiry type'),
  name: text('Name', 80),
  mobile: mobileSchema,
  company: optionalText(100),
  city: optionalText(60),
  wallId: z.string().trim().regex(/^(MW-\d+)?$/, 'Wall ID is not valid').default(''),
  message: text('Message', 1000),
});

const yesNo = z.enum(['true', 'false']).transform((v) => v === 'true').optional();
const word = z.string().trim().max(60).optional();
const paging = { page: z.coerce.number().int().min(1).max(10_000), limit: z.coerce.number().int().min(1).max(50).default(20), q: z.string().trim().max(80).optional() };
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((d) => !Number.isNaN(Date.parse(d))).optional();

/** Query of the paged lead list for staff. `status` may name several, separated by commas; `assignedTo=none` finds leads nobody has. */
export const leadSearchSchema = z.object({
  ...paging, city: word, district: word, branchId: word, assignedTo: word, from: date, to: date, published: yesNo, duplicate: yesNo,
  status: z.string().transform((s) => s.split(',')).pipe(z.array(z.enum(Object.keys(LEAD_STATUS)))).optional(),
});

/** Query of the paged wall list for advertisers. Values arrive as text. */
export const wallSearchSchema = z.object({
  ...paging,
  city: word,
  wallType: z.enum(Object.keys(WALL_TYPES)).optional(),
  adMedium: z.enum(['BANNER', 'PAINTING']).optional(),
  facing: z.enum(Object.keys(FACINGS)).optional(),
  minArea: z.coerce.number().min(0).optional(),
  maxArea: z.coerce.number().min(0).optional(),
  saved: yesNo,
});

export const updateOwnerSchema = z.object({
  name: text('Name', 80),
  whatsapp: mobileSchema,
  city: z.string().trim().max(60).default(''),
  /** The place chosen on the map. null: only the city is known. Left out: unchanged. */
  location: locationSchema.nullable().optional(),
});

/** Zod error -> { field: message } for forms. */
export function fieldErrors(error) {
  const out = {};
  for (const issue of error.issues) out[issue.path.join('.') || '_'] ??= issue.message;
  return out;
}
