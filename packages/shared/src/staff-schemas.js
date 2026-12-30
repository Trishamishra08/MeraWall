/** Input rules for the panels and the Advertiser App. */
import { z } from 'zod';
import { STAFF_ROLE } from './roles.js';
import { DEFAULT_TEXTS, FONTS, FONT_PLACES, PICTURE_KEYS, TEXT_LIMITS } from './texts.js';
import { emailSchema, mobileSchema, ownerStepSchema, wallShape, areaError, areaFits, text, optionalText } from './schemas.js';

const money = (label) => z.coerce.number({ error: `Enter the ${label}` }).int('Enter a whole amount').min(1, `Enter the ${label}`).max(100_000_000, 'Amount looks too large');
const months = z.coerce.number({ error: 'Enter the number of months' }).int('Enter whole months').min(1, 'At least 1 month').max(60, 'At most 60 months');
const day = (label) => z.string({ error: `Choose the ${label}` }).regex(/^\d{4}-\d{2}-\d{2}$/, `Choose the ${label}`).refine((d) => !Number.isNaN(Date.parse(d)), `Choose the ${label}`);
const medium = z.enum(['BANNER', 'PAINTING'], { error: 'Choose banner or painting' });
const wallId = z.string().trim().regex(/^MW-\d+$/, 'Enter a wall ID such as MW-1001');

/** Photos travel as small JPEGs inside the request. The server checks the bytes again. */
export const photoSchema = z.string({ error: 'Add a photo' }).regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/, 'Use a JPG, PNG or WebP photo').max(4_000_000, 'Photo is too large');
/** A person's own picture: '' removes it. */
export const ownPhotoSchema = z.object({ photo: z.union([z.literal(''), photoSchema], { error: 'Use a JPG, PNG or WebP photo' }) });

export const reasonSchema = z.object({ reason: text('Reason', 300) });
export const remarkSchema = z.object({ text: text('Remark', 500) });
export const referenceSchema = z.object({ reference: optionalText(80) });

export const editLeadSchema = z.object({ ...ownerStepSchema.shape, ...wallShape.shape }).refine(areaFits, areaError);

export const visitSchema = z.object({
  photosOk: z.boolean(), locationOk: z.boolean(), ownershipOk: z.boolean(),
  lengthFt: z.coerce.number().min(1, 'Enter the measured length').max(1000, 'Length looks too large'),
  heightFt: z.coerce.number().min(1, 'Enter the measured height').max(1000, 'Height looks too large'),
  note: text('Visit note', 500),
  location: z.object({ lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) }).nullable().default(null),
  photos: z.array(photoSchema).min(1, 'Add at least one photo from the visit').max(3, 'At most 3 photos'),
});

export const agreementSchema = z.object({ rentPerMonth: money('agreed rent per month'), startDate: day('agreement start date'), months });

export const branchSchema = z.object({
  name: text('Branch name', 60),
  city: text('City', 60),
  districts: z.array(z.string().trim().min(2).max(60)).min(1, 'Add at least one district').max(50),
  active: z.boolean().default(true),
});

/** '' means: keep the present password. */
const newPassword = z.string().max(200, 'Password is too long').refine((p) => !p || p.length >= 8, 'Use at least 8 characters').default('');
const person = { name: text('Name', 80), email: emailSchema, mobile: z.union([z.literal(''), mobileSchema], { error: 'Enter a valid 10-digit mobile number' }).default('') };

/** Changing someone. A new person also needs a password: newStaffSchema. */
export const staffSchema = z.object({
  ...person,
  password: newPassword,
  role: z.enum(Object.keys(STAFF_ROLE), { error: 'Choose a role' }),
  branchId: z.string().trim().max(20).default(''),
  active: z.boolean().default(true),
}).refine((s) => !['BRANCH_MANAGER', 'FIELD_EXECUTIVE'].includes(s.role) || s.branchId, { path: ['branchId'], message: 'Choose a branch for this role' });
export const newStaffSchema = staffSchema.refine((s) => s.password, { path: ['password'], message: 'Enter a password' });

/** A staff member's own details. A new email or password also needs the present password. */
export const accountSchema = z.object({ ...person, newPassword, currentPassword: z.string().max(200, 'Password is too long').default('') });

export const advertiserProfileSchema = z.object({
  name: text('Contact person', 80),
  company: text('Company or brand', 100),
  whatsapp: mobileSchema,
  city: text('City', 60),
  gstin: z.string().trim().toUpperCase().regex(/^([0-9]{2}[A-Z0-9]{13})?$/, 'Enter a valid 15-character GSTIN').default(''),
});

export const bookingRequestSchema = z.object({ wallId, adMedium: medium, startDate: day('start date'), months, message: optionalText(500) });
export const quoteSchema = z.object({ pricePerMonth: money('price per month'), startDate: day('start date'), months, note: optionalText(300) });
export const officeBookingSchema = z.object({
  wallId, name: text('Contact person', 80), company: text('Company or brand', 100), mobile: mobileSchema,
  adMedium: medium, startDate: day('start date'), months, pricePerMonth: money('price per month'),
});

export const enquiryUpdateSchema = z.object({ status: z.enum(['NEW', 'CONTACTED', 'CLOSED']), note: optionalText(500) });
export const ownerPaymentSchema = z.object({ leadId: wallId, month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Choose the month'), amount: money('amount') });

export const settingsSchema = z.object({
  markupPercent: z.coerce.number({ error: 'Enter a percentage' }).min(0, 'Cannot be negative').max(500, 'Looks too large'),
  minBookingMonths: months,
  paymentBeforePosting: z.boolean(),
  registrationOpen: z.boolean(),
  bookingOpen: z.boolean(),
});
export const DEFAULT_SETTINGS = Object.freeze({ markupPercent: 30, minBookingMonths: 1, paymentBeforePosting: true, registrationOpen: true, bookingOpen: true });

const list = (shape, max) => z.array(z.object(shape)).max(max);
const faq = { q: text('Question', 200), a: text('Answer', 1000) };
/** '' keeps the built-in picture. A new one arrives as photo data; a stored one is sent back as its address. */
const picture = z.string().max(4_000_000, 'Picture is too large').default('');
const each = (keys, make) => z.object(Object.fromEntries(keys.map((key) => [key, make(key)]))).prefault({});
const font = z.enum(['', ...Object.keys(FONTS)], { error: 'Choose a font' }).default('');
export const contentSchema = z.object({
  ticker: z.array(text('Line', 60)).min(1, 'Add at least one line').max(5),
  support: z.object({ phone: mobileSchema, whatsapp: mobileSchema }),
  banner: z.object({ line1: text('First line', 30), line2: text('Second line', 30), highlight: text('Highlighted line', 30), button: text('Button', 30), image: picture }),
  logo: picture,
  pictures: each(PICTURE_KEYS, () => picture),
  /** An empty text goes back to the original one. */
  texts: each(Object.keys(DEFAULT_TEXTS), (key) => z.string().trim().max(TEXT_LIMITS[key].max, `At most ${TEXT_LIMITS[key].max} letters`).default('').transform((v) => v || DEFAULT_TEXTS[key])),
  fonts: each(Object.keys(FONT_PLACES), () => z.object({ heading: font, body: font }).prefault({})),
  policies: list({ id: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, 'Not a valid address'), title: text('Title', 80), text: text('Text', 20_000), updated: day('date'), published: z.boolean().default(false) }, 12)
    .refine((all) => new Set(all.map((p) => p.id)).size === all.length, 'Two policies have the same address').optional(),
  about: z.object({ intro: text('Introduction', 400), paragraphs: z.array(text('Paragraph', 1500)).min(1, 'Add at least one paragraph').max(10) }),
  services: list({ title: text('Title', 60), text: text('Text', 300) }, 12),
  ownerFaqs: list(faq, 30),
  advertiserFaqs: list(faq, 30),
  testimonials: list({ name: text('Name', 80), place: optionalText(80), text: text('Testimonial', 500) }, 30),
  posts: list({ id: z.string().max(40), title: text('Title', 120), text: text('Text', 5000), date: day('date'), popup: z.boolean().default(false) }, 100),
  cities: z.array(text('City', 60)).max(300),
});
